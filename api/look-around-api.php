<?php
require 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? null;

try {
    $db = Database::getInstance()->getConnection();

    if ($method === 'GET' && $action === 'list') {
        // Get all locations (including inactive for debugging)
        $includeInactive = $_GET['all'] ?? false;
        $query = "SELECT * FROM look_around_locations";
        if (!$includeInactive) {
            $query .= " WHERE is_active = 1";
        }
        $query .= " ORDER BY created_at ASC";

        $result = $db->query($query);
        $locations = [];
        if ($result) {
            while ($row = $result->fetch_assoc()) {
                $locations[] = $row;
            }
        }
        error_log("API: Query returned " . count($locations) . " locations. Query: " . $query);
        sendResponse(['success' => true, 'data' => $locations, 'debug' => ['query' => $query, 'count' => count($locations)]]);
    }

    if ($method === 'GET' && $action === 'get') {
        // Get single location
        $id = $_GET['id'] ?? null;
        $slug = $_GET['slug'] ?? null;

        if ($id) {
            $stmt = $db->prepare("SELECT * FROM look_around_locations WHERE id = ?");
            $stmt->bind_param("i", $id);
        } elseif ($slug) {
            $stmt = $db->prepare("SELECT * FROM look_around_locations WHERE slug = ?");
            $stmt->bind_param("s", $slug);
        } else {
            sendResponse(['error' => 'ID or slug required'], 400);
        }

        $stmt->execute();
        $result = $stmt->get_result();
        $location = $result->fetch_assoc();

        if (!$location) {
            sendResponse(['error' => 'Location not found'], 404);
        }

        // Get images for this location
        $imagesResult = $db->query("SELECT * FROM look_around_location_images WHERE location_id = " . $location['id'] . " ORDER BY display_order");
        $location['images'] = [];
        while ($img = $imagesResult->fetch_assoc()) {
            $location['images'][] = $img;
        }

        sendResponse(['success' => true, 'data' => $location]);
    }

    if ($method === 'POST' && $action === 'create') {
        // Create new location
        $data = json_decode(file_get_contents('php://input'), true);

        $slug = $data['slug'] ?? null;
        $name = $data['name'] ?? null;
        $kicker = $data['kicker'] ?? null;
        $tagline = $data['tagline'] ?? null;
        $description = $data['description'] ?? null;
        $still_image = $data['still_image'] ?? null;
        $chapters = $data['chapters'] ?? 3;

        if (!$slug || !$name) {
            sendResponse(['error' => 'Slug and name are required'], 400);
        }

        $stmt = $db->prepare("INSERT INTO look_around_locations (slug, name, kicker, tagline, description, still_image, chapters) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("ssssssi", $slug, $name, $kicker, $tagline, $description, $still_image, $chapters);

        if ($stmt->execute()) {
            sendResponse(['success' => true, 'id' => $db->insert_id, 'message' => 'Location created successfully']);
        } else {
            sendResponse(['error' => $stmt->error], 400);
        }
    }

    if ($method === 'POST' && $action === 'update') {
        // Update location
        $data = json_decode(file_get_contents('php://input'), true);
        $id = $data['id'] ?? null;

        if (!$id) {
            sendResponse(['error' => 'ID is required'], 400);
        }

        $name = $data['name'] ?? null;
        $kicker = $data['kicker'] ?? null;
        $tagline = $data['tagline'] ?? null;
        $description = $data['description'] ?? null;
        $still_image = $data['still_image'] ?? null;
        $chapters = $data['chapters'] ?? null;

        $updateFields = [];
        $types = '';
        $params = [];

        if ($name !== null) {
            $updateFields[] = "name = ?";
            $types .= "s";
            $params[] = $name;
        }
        if ($kicker !== null) {
            $updateFields[] = "kicker = ?";
            $types .= "s";
            $params[] = $kicker;
        }
        if ($tagline !== null) {
            $updateFields[] = "tagline = ?";
            $types .= "s";
            $params[] = $tagline;
        }
        if ($description !== null) {
            $updateFields[] = "description = ?";
            $types .= "s";
            $params[] = $description;
        }
        if ($still_image !== null) {
            $updateFields[] = "still_image = ?";
            $types .= "s";
            $params[] = $still_image;
        }
        if ($chapters !== null) {
            $updateFields[] = "chapters = ?";
            $types .= "i";
            $params[] = $chapters;
        }

        if (empty($updateFields)) {
            sendResponse(['error' => 'No fields to update'], 400);
        }

        $types .= "i";
        $params[] = $id;

        $sql = "UPDATE look_around_locations SET " . implode(", ", $updateFields) . " WHERE id = ?";
        $stmt = $db->prepare($sql);
        $stmt->bind_param($types, ...$params);

        if ($stmt->execute()) {
            sendResponse(['success' => true, 'message' => 'Location updated successfully']);
        } else {
            sendResponse(['error' => $stmt->error], 400);
        }
    }

    if ($method === 'POST' && $action === 'delete') {
        // Delete location
        $data = json_decode(file_get_contents('php://input'), true);
        $id = $data['id'] ?? null;

        if (!$id) {
            sendResponse(['error' => 'ID is required'], 400);
        }

        $stmt = $db->prepare("UPDATE look_around_locations SET is_active = 0 WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            sendResponse(['success' => true, 'message' => 'Location deleted successfully']);
        } else {
            sendResponse(['error' => $stmt->error], 400);
        }
    }

    if ($method === 'POST' && $action === 'upload-image') {
        // Upload image for location
        $location_id = $_POST['location_id'] ?? null;

        if (!$location_id || !isset($_FILES['image'])) {
            sendResponse(['error' => 'Location ID and image file are required'], 400);
        }

        $file = $_FILES['image'];
        $filename = time() . '_' . basename($file['name']);
        $uploadPath = UPLOAD_DIR . 'look-around/';

        if (!is_dir($uploadPath)) {
            mkdir($uploadPath, 0777, true);
        }

        if (move_uploaded_file($file['tmp_name'], $uploadPath . $filename)) {
            $imageUrl = UPLOAD_URL . 'look-around/' . $filename;
            $display_order = $_POST['display_order'] ?? 0;

            $stmt = $db->prepare("INSERT INTO look_around_location_images (location_id, image_url, display_order) VALUES (?, ?, ?)");
            $stmt->bind_param("isi", $location_id, $imageUrl, $display_order);

            if ($stmt->execute()) {
                sendResponse(['success' => true, 'image_id' => $db->insert_id, 'image_url' => $imageUrl]);
            } else {
                sendResponse(['error' => $stmt->error], 400);
            }
        } else {
            sendResponse(['error' => 'Failed to upload image'], 400);
        }
    }

    sendResponse(['error' => 'Invalid action or method'], 400);

} catch (Exception $e) {
    sendResponse(['error' => $e->getMessage()], 500);
}
?>
