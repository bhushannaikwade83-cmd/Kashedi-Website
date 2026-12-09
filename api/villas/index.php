<?php
require_once '../config.php';

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$path = explode('/', trim($_SERVER['PATH_INFO'] ?? '', '/'));

// Routes: GET /, GET /:id, POST /, PUT /:id, DELETE /:id
$action = $path[0] ?? null;

if ($method === 'GET' && empty($action)) {
    // Get all villas
    $result = $db->query('SELECT * FROM villas ORDER BY created_at DESC');
    $villas = [];

    while ($row = $result->fetch_assoc()) {
        $row['amenities'] = json_decode($row['amenities'], true) ?? [];

        // Get photos for this villa
        $photoResult = $db->query(
            'SELECT photo_path FROM villa_photos WHERE villa_id = ? ORDER BY photo_order',
            's',
            [$row['id']]
        );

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
    $result = $db->query('SELECT * FROM villas WHERE id = ?', 's', [$action]);
    $villa = $result->fetch_assoc();

    if (!$villa) {
        sendResponse(['error' => 'Villa not found'], 404);
    }

    $villa['amenities'] = json_decode($villa['amenities'], true) ?? [];

    // Get photos
    $photoResult = $db->query(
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
    $db->query(
        'INSERT INTO villas (id, name, size, price, orientation, status, description, amenities)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        'ssssssss',
        [$id, $name, $size, $price, $orientation, $status, $description, $amenities]
    );

    // Handle photo uploads
    foreach ($photos as $index => $photoData) {
        // If photo is base64, save to file system
        if (strpos($photoData, 'data:image') === 0) {
            $photoFile = saveBase64Image($photoData, $id, $index);
            if ($photoFile) {
                $db->query(
                    'INSERT INTO villa_photos (villa_id, photo_path, photo_order) VALUES (?, ?, ?)',
                    'ssi',
                    [$id, $photoFile, $index]
                );
            }
        } else {
            // Already a file path
            $db->query(
                'INSERT INTO villa_photos (villa_id, photo_path, photo_order) VALUES (?, ?, ?)',
                'ssi',
                [$id, $photoData, $index]
            );
        }
    }

    sendResponse(['success' => true, 'id' => $id], 201);
}

elseif ($method === 'PUT' && $action) {
    // Update villa
    $input = json_decode(file_get_contents('php://input'), true);

    // Check if villa exists
    $result = $db->query('SELECT * FROM villas WHERE id = ?', 's', [$action]);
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
        $db->query($sql, $types, $params);
    }

    // Handle photo updates if provided
    if (isset($input['photos'])) {
        // Delete old photos
        $db->query('DELETE FROM villa_photos WHERE villa_id = ?', 's', [$action]);

        // Insert new photos
        foreach ($input['photos'] as $index => $photoData) {
            if (strpos($photoData, 'data:image') === 0) {
                $photoFile = saveBase64Image($photoData, $action, $index);
                if ($photoFile) {
                    $db->query(
                        'INSERT INTO villa_photos (villa_id, photo_path, photo_order) VALUES (?, ?, ?)',
                        'ssi',
                        [$action, $photoFile, $index]
                    );
                }
            } else {
                $db->query(
                    'INSERT INTO villa_photos (villa_id, photo_path, photo_order) VALUES (?, ?, ?)',
                    'ssi',
                    [$action, $photoData, $index]
                );
            }
        }
    }

    sendResponse(['success' => true]);
}

elseif ($method === 'DELETE' && $action) {
    // Delete villa
    $result = $db->query('SELECT * FROM villas WHERE id = ?', 's', [$action]);
    if (!$result->fetch_assoc()) {
        sendResponse(['error' => 'Villa not found'], 404);
    }

    // Delete photos from filesystem
    $photoResult = $db->query(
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

    // Delete from database (cascading)
    $db->query('DELETE FROM villas WHERE id = ?', 's', [$action]);

    sendResponse(['success' => true]);
}

else {
    sendResponse(['error' => 'Invalid request'], 400);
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
