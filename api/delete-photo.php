<?php
require_once './config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'DELETE') {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!isset($input['villa_id']) || !isset($input['photo_index'])) {
        sendResponse(['error' => 'Missing villa_id or photo_index'], 400);
    }

    $villaId = $input['villa_id'];
    $photoIndex = $input['photo_index'];

    $database = Database::getInstance();

    // Get the photo to delete
    $photoResult = $database->query(
        'SELECT photo_path FROM villa_photos WHERE villa_id = ? ORDER BY photo_order LIMIT 1 OFFSET ?',
        'si',
        [$villaId, $photoIndex]
    );

    if (!$photoResult || !$photoResult->fetch_assoc()) {
        sendResponse(['error' => 'Photo not found'], 404);
    }

    // Delete the photo from database
    $database->query(
        'DELETE FROM villa_photos WHERE villa_id = ? AND photo_order = ?',
        'si',
        [$villaId, $photoIndex]
    );

    // Reorder remaining photos
    $allPhotos = $database->query(
        'SELECT id, photo_order FROM villa_photos WHERE villa_id = ? ORDER BY photo_order',
        's',
        [$villaId]
    );

    $newOrder = 0;
    while ($row = $allPhotos->fetch_assoc()) {
        $database->query(
            'UPDATE villa_photos SET photo_order = ? WHERE id = ?',
            'ii',
            [$newOrder, $row['id']]
        );
        $newOrder++;
    }

    sendResponse(['success' => true, 'message' => 'Photo deleted']);
} else {
    sendResponse(['error' => 'Invalid request'], 400);
}
?>
