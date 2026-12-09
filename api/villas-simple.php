<?php
require_once './config.php';

$database = Database::getInstance();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$path = explode('/', trim($_SERVER['PATH_INFO'] ?? '', '/'));
$action = $path[0] ?? null;

try {
    if ($method === 'GET' && empty($action)) {
        // Get all villas
        $result = $database->query('SELECT * FROM villas ORDER BY created_at DESC');

        if (!$result) {
            sendResponse(['error' => 'Query failed'], 500);
        }

        $villas = [];
        while ($row = $result->fetch_assoc()) {
            $row['amenities'] = json_decode($row['amenities'], true) ?? [];

            // Get photos for this villa
            $photoResult = $database->query(
                'SELECT photo_path FROM villa_photos WHERE villa_id = ? ORDER BY photo_order',
                's',
                [$row['id']]
            );

            $photos = [];
            if ($photoResult) {
                while ($photoRow = $photoResult->fetch_assoc()) {
                    $photos[] = $photoRow['photo_path'];
                }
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
        if ($photoResult) {
            while ($photoRow = $photoResult->fetch_assoc()) {
                $photos[] = $photoRow['photo_path'];
            }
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

        // Handle photos (already uploaded, just insert URLs)
        foreach ($photos as $index => $photoUrl) {
            if (!empty($photoUrl)) {
                $database->query(
                    'INSERT INTO villa_photos (villa_id, photo_path, photo_order) VALUES (?, ?, ?)',
                    'ssi',
                    [$id, $photoUrl, $index]
                );
            }
        }

        sendResponse(['success' => true, 'id' => $id], 201);
    }

    elseif ($method === 'PUT' && $action) {
        // Update villa
        $input = json_decode(file_get_contents('php://input'), true);

        // Check if villa exists
        $result = $database->query('SELECT * FROM villas WHERE id = ?', 's', [$action]);
        if (!$result || !$result->fetch_assoc()) {
            sendResponse(['error' => 'Villa not found'], 404);
        }

        $name = $input['name'] ?? null;
        $size = $input['size'] ?? null;
        $price = $input['price'] ?? null;
        $orientation = $input['orientation'] ?? null;
        $status = $input['status'] ?? null;
        $description = $input['description'] ?? null;
        $amenities = isset($input['amenities']) ? json_encode($input['amenities']) : null;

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
            $database->query('DELETE FROM villa_photos WHERE villa_id = ?', 's', [$action]);

            foreach ($input['photos'] as $index => $photoUrl) {
                if (!empty($photoUrl)) {
                    $database->query(
                        'INSERT INTO villa_photos (villa_id, photo_path, photo_order) VALUES (?, ?, ?)',
                        'ssi',
                        [$action, $photoUrl, $index]
                    );
                }
            }
        }

        sendResponse(['success' => true]);
    }

    elseif ($method === 'DELETE' && $action) {
        // Delete villa
        $result = $database->query('SELECT * FROM villas WHERE id = ?', 's', [$action]);
        if (!$result || !$result->fetch_assoc()) {
            sendResponse(['error' => 'Villa not found'], 404);
        }

        // Delete from database (photos cascade delete)
        $database->query('DELETE FROM villas WHERE id = ?', 's', [$action]);

        sendResponse(['success' => true]);
    }

    else {
        sendResponse(['error' => 'Invalid request'], 400);
    }

} catch (Exception $e) {
    sendResponse(['error' => $e->getMessage()], 500);
}
?>
