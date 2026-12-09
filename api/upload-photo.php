<?php
require_once './config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!isset($input['photo']) || !isset($input['villa_id'])) {
        sendResponse(['error' => 'Missing photo or villa_id'], 400);
    }

    $photoData = $input['photo']; // Base64 image
    $villaId = $input['villa_id'];
    $photoIndex = $input['photo_index'] ?? 0;

    // Save the base64 photo and get the URL
    $photoUrl = saveBase64Image($photoData, $villaId, $photoIndex);

    if (!$photoUrl) {
        sendResponse(['error' => 'Failed to upload photo'], 500);
    }

    sendResponse(['success' => true, 'photo_url' => $photoUrl], 201);
} else {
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

    $villaDir = UPLOAD_DIR . 'villas';
    if (!is_dir($villaDir)) {
        mkdir($villaDir, 0755, true);
    }

    $filename = $villaId . '_' . $index . '_' . time() . '.' . $extension;
    $filepath = UPLOAD_DIR . 'villas/' . $filename;

    $imageData = base64_decode(preg_replace('/^data:image\/\w+;base64,/', '', $base64Data));

    if (file_put_contents($filepath, $imageData)) {
        return UPLOAD_URL . 'villas/' . $filename;
    }

    return null;
}
?>
