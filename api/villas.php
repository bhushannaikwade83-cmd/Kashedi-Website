<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/config.php';

try {
    $database = Database::getInstance();
    $db = $database->getConnection();
    $method = $_SERVER['REQUEST_METHOD'];
    $path = explode('/', trim($_SERVER['PATH_INFO'] ?? '', '/'));

    // Routes: GET /, GET /:id, POST /, PUT /:id, DELETE /:id
    $action = $path[0] ?? null;

    if ($method === 'GET' && empty($action)) {
    // Get all villas
    $db = $database->getConnection();
    $stmt = $db->prepare('SELECT * FROM villas ORDER BY created_at DESC');
    $stmt->execute();
    $result = $stmt->get_result();

    if (!$result) {
        sendResponse(['error' => 'Query failed'], 500);
    }

    $villas = [];

    while ($row = $result->fetch_assoc()) {
        $row['amenities'] = json_decode($row['amenities'], true) ?? [];

        // Get photos for this villa
        $photoStmt = $db->prepare('SELECT photo_path FROM villa_photos WHERE villa_id = ? ORDER BY photo_order');
        $photoStmt->bind_param('s', $row['id']);
        $photoStmt->execute();
        $photoResult = $photoStmt->get_result();

        $photos = [];
        while ($photoRow = $photoResult->fetch_assoc()) {
            $photos[] = $photoRow['photo_path'];
        }
        $row['photos'] = $photos;

        $villas[] = $row;
    }

    sendResponse(['data' => $villas]);
}

elseif ($method === 'GET' && $action) {
    // Get single villa by ID
    $result = $database->query('SELECT * FROM villas WHERE id = ?', 's', [$action]);

    if (!$result) {
        sendResponse(['error' => 'Query failed'], 500);
    }

    $villa = $result->fetch_assoc();

    if (!$villa) {
        sendResponse(['error' => 'Villa not found'], 404);
    }

    $villa['amenities'] = json_decode($villa['amenities'], true) ?? [];

    // Get photos
    $photoResult = $database->query(
        'SELECT photo_path FROM villa_photos WHERE villa_id = ? ORDER BY photo_order',
        's',
        [$villa['id']]
    );

    $photos = [];
    while ($photoRow = $photoResult->fetch_assoc()) {
        $photos[] = $photoRow['photo_path'];
    }
    $villa['photos'] = $photos;

    sendResponse(['data' => $villa]);
}

elseif ($method === 'POST') {
    // Create new villa
    $input = json_decode(file_get_contents('php://input'), true);

    if (!$input['id'] || !$input['name'] || !$input['size'] || !$input['price']) {
        sendResponse(['error' => 'Missing required fields'], 400);
    }

    $id = $input['id'];
    $name = $input['name'];
    $size = $input['size'];
    $price = $input['price'];
    $orientation = $input['orientation'] ?? '';
    $status = $input['status'] ?? 'available';
    $description = $input['description'] ?? '';
    $amenities = json_encode($input['amenities'] ?? []);
    $photos = $input['photos'] ?? [];

    // Insert villa
    $database->query(
        'INSERT INTO villas (id, name, size, price, orientation, status, description, amenities)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        'ssssssss',
        [$id, $name, $size, $price, $orientation, $status, $description, $amenities]
    );

    // Handle photo uploads
    foreach ($photos as $index => $photoData) {
        // If photo is already a URL (pre-uploaded), use it directly
        if (strpos($photoData, 'http') === 0 || strpos($photoData, 'https') === 0) {
            $database->query(
                'INSERT INTO villa_photos (villa_id, photo_path, photo_order) VALUES (?, ?, ?)',
                'ssi',
                [$id, $photoData, $index]
            );
        }
        // If photo is base64, save to file system
        elseif (strpos($photoData, 'data:image') === 0) {
            $photoFile = saveBase64Image($photoData, $id, $index);
            if ($photoFile) {
                $database->query(
                    'INSERT INTO villa_photos (villa_id, photo_path, photo_order) VALUES (?, ?, ?)',
                    'ssi',
                    [$id, $photoFile, $index]
                );
            }
        }
    }

    sendResponse(['success' => true, 'id' => $id], 201);
}

elseif ($method === 'PUT' && $action) {
    // Update villa
    $input = json_decode(file_get_contents('php://input'), true);

    // Check if villa exists
    $result = $database->query('SELECT * FROM villas WHERE id = ?', 's', [$action]);
    if (!$result->fetch_assoc()) {
        sendResponse(['error' => 'Villa not found'], 404);
    }

    $name = $input['name'] ?? null;
    $size = $input['size'] ?? null;
    $price = $input['price'] ?? null;
    $orientation = $input['orientation'] ?? null;
    $status = $input['status'] ?? null;
    $description = $input['description'] ?? null;
    $amenities = isset($input['amenities']) ? json_encode($input['amenities']) : null;

    // Build dynamic update query
    $updates = [];
    $types = '';
    $params = [];

    if ($name !== null) { $updates[] = 'name = ?'; $types .= 's'; $params[] = $name; }
    if ($size !== null) { $updates[] = 'size = ?'; $types .= 's'; $params[] = $size; }
    if ($price !== null) { $updates[] = 'price = ?'; $types .= 's'; $params[] = $price; }
    if ($orientation !== null) { $updates[] = 'orientation = ?'; $types .= 's'; $params[] = $orientation; }
    if ($status !== null) { $updates[] = 'status = ?'; $types .= 's'; $params[] = $status; }
    if ($description !== null) { $updates[] = 'description = ?'; $types .= 's'; $params[] = $description; }
    if ($amenities !== null) { $updates[] = 'amenities = ?'; $types .= 's'; $params[] = $amenities; }

    if (!empty($updates)) {
        $types .= 's';
        $params[] = $action;

        $sql = 'UPDATE villas SET ' . implode(', ', $updates) . ' WHERE id = ?';
        $database->query($sql, $types, $params);
    }

    // Handle photo updates if provided
    if (isset($input['photos'])) {
        // Delete old photos
        $database->query('DELETE FROM villa_photos WHERE villa_id = ?', 's', [$action]);

        // Insert new photos
        foreach ($input['photos'] as $index => $photoData) {
            // If photo is already a URL (pre-uploaded), use it directly
            if (strpos($photoData, 'http') === 0 || strpos($photoData, 'https') === 0) {
                $database->query(
                    'INSERT INTO villa_photos (villa_id, photo_path, photo_order) VALUES (?, ?, ?)',
                    'ssi',
                    [$action, $photoData, $index]
                );
            }
            // If photo is base64, save to file system
            elseif (strpos($photoData, 'data:image') === 0) {
                $photoFile = saveBase64Image($photoData, $action, $index);
                if ($photoFile) {
                    $database->query(
                        'INSERT INTO villa_photos (villa_id, photo_path, photo_order) VALUES (?, ?, ?)',
                        'ssi',
                        [$action, $photoFile, $index]
                    );
                }
            }
        }
    }

    sendResponse(['success' => true]);
}

elseif ($method === 'DELETE' && $action) {
    // Delete villa
    $result = $database->query('SELECT * FROM villas WHERE id = ?', 's', [$action]);
    if (!$result->fetch_assoc()) {
        sendResponse(['error' => 'Villa not found'], 404);
    }

    // Delete photos from filesystem AND database
    $photoResult = $database->query(
        'SELECT photo_path FROM villa_photos WHERE villa_id = ?',
        's',
        [$action]
    );

    while ($photoRow = $photoResult->fetch_assoc()) {
        $filePath = dirname(__DIR__) . $photoRow['photo_path'];
        if (file_exists($filePath)) {
            unlink($filePath);
        }
    }

    // Delete photos from database
    $database->query('DELETE FROM villa_photos WHERE villa_id = ?', 's', [$action]);

    // Delete villa from database
    $database->query('DELETE FROM villas WHERE id = ?', 's', [$action]);

    sendResponse(['success' => true]);
}

else {
    sendResponse(['error' => 'Invalid request'], 400);
}

} catch (Exception $e) {
    sendResponse(['error' => $e->getMessage()], 500);
}

// Helper function to save base64 image
function saveBase64Image($base64Data, $villaId, $index) {
    if (!preg_match('/^data:image\/(\w+);base64,/', $base64Data, $matches)) {
        return null;
    }

    $extension = $matches[1];
    if (!in_array($extension, ['jpeg', 'jpg', 'png', 'gif', 'webp'])) {
        return null;
    }

    @mkdir(UPLOAD_DIR . 'villas', 0755, true);

    $filename = $villaId . '_' . $index . '_' . time() . '.' . $extension;
    $filepath = UPLOAD_DIR . 'villas/' . $filename;

    $imageData = base64_decode(preg_replace('/^data:image\/\w+;base64,/', '', $base64Data));

    if (file_put_contents($filepath, $imageData)) {
        return UPLOAD_URL . 'villas/' . $filename;
    }

    return null;
}
?>
