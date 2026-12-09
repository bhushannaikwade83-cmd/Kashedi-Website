<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database connection
$host = 'localhost';
$user = 'digitrix_KASHEDI';
$pass = 'KASHEDI@70';
$db = 'digitrix_KASHEDI';

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed: ' . $conn->connect_error]);
    exit();
}

// GET - Fetch all photos with their amenities
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $query = "SELECT ap.id, ap.title, ap.photo_url, ap.description,
              GROUP_CONCAT(CONCAT(apm.amenity_id, ':', ma.label) SEPARATOR '|') as amenities
              FROM amenity_photos ap
              LEFT JOIN amenity_photo_mapping apm ON ap.id = apm.photo_id
              LEFT JOIN masterplan_amenities ma ON apm.amenity_id = ma.id
              GROUP BY ap.id
              ORDER BY ap.created_at DESC";

    $result = $conn->query($query);

    if (!$result) {
        http_response_code(500);
        echo json_encode(['error' => 'Query failed: ' . $conn->error]);
        exit();
    }

    $photos = [];

    while ($row = $result->fetch_assoc()) {
        $amenities = [];
        if ($row['amenities']) {
            foreach (explode('|', $row['amenities']) as $item) {
                if ($item) {
                    $parts = explode(':', $item);
                    if (count($parts) === 2) {
                        $amenities[] = ['id' => $parts[0], 'label' => $parts[1]];
                    }
                }
            }
        }
        $row['amenities'] = $amenities;
        $photos[] = $row;
    }

    echo json_encode($photos);
}

// POST - Upload photo with amenities
elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {

    if (!isset($_FILES['file'])) {
        http_response_code(400);
        echo json_encode(['error' => 'No file uploaded']);
        exit();
    }

    $file = $_FILES['file'];
    $amenity_ids = $_POST['amenity_ids'] ?? '[]';
    $title = $_POST['title'] ?? '';
    $description = $_POST['description'] ?? '';

    if ($file['error'] !== UPLOAD_ERR_OK) {
        $errorMsg = 'Upload error: ';
        switch ($file['error']) {
            case UPLOAD_ERR_INI_SIZE: $errorMsg .= 'File exceeds upload_max_filesize'; break;
            case UPLOAD_ERR_FORM_SIZE: $errorMsg .= 'File exceeds MAX_FILE_SIZE'; break;
            case UPLOAD_ERR_PARTIAL: $errorMsg .= 'File only partially uploaded'; break;
            case UPLOAD_ERR_NO_TMP_DIR: $errorMsg .= 'Missing temp folder'; break;
            case UPLOAD_ERR_CANT_WRITE: $errorMsg .= 'Failed to write file'; break;
            case UPLOAD_ERR_EXTENSION: $errorMsg .= 'Upload blocked by extension'; break;
            default: $errorMsg .= 'Unknown error (' . $file['error'] . ')';
        }
        http_response_code(400);
        echo json_encode(['error' => $errorMsg]);
        exit();
    }

    // Save file
    $upload_dir = __DIR__ . '/uploads/amenity-photos/';

    // Try to create directory
    if (!is_dir($upload_dir)) {
        if (!@mkdir($upload_dir, 0777, true)) {
            // If mkdir fails, try parent directory
            $parent_dir = __DIR__ . '/uploads/';
            if (!is_dir($parent_dir)) {
                @mkdir($parent_dir, 0777, true);
            }
            if (!is_dir($upload_dir)) {
                @mkdir($upload_dir, 0777, true);
            }
        }
    }

    // Make sure directory is writable
    if (is_dir($upload_dir)) {
        @chmod($upload_dir, 0777);
    }

    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $filename = 'photo-' . time() . '.' . $ext;
    $filepath = $upload_dir . $filename;

    if (!move_uploaded_file($file['tmp_name'], $filepath)) {
        http_response_code(500);
        error_log("UPLOAD FAILED: tmp=" . $file['tmp_name'] . ", dest=" . $filepath . ", dir_exists=" . (is_dir($upload_dir) ? 'YES' : 'NO') . ", writable=" . (is_writable($upload_dir) ? 'YES' : 'NO'));
        echo json_encode([
            'error' => 'Failed to save file - check server permissions',
            'debug' => [
                'dest_path' => $filepath,
                'dir' => $upload_dir,
                'dir_exists' => is_dir($upload_dir),
                'dir_writable' => is_writable($upload_dir),
                'dir_perms' => substr(sprintf('%o', fileperms($upload_dir)), -4) ?? 'unknown'
            ]
        ]);
        exit();
    }

    // Verify file was saved
    if (!file_exists($filepath)) {
        http_response_code(500);
        error_log("FILE NOT FOUND AFTER SAVE: " . $filepath);
        echo json_encode([
            'error' => 'File was not saved properly',
            'file_path' => $filepath,
            'file_size' => @filesize($filepath)
        ]);
        exit();
    }

    $photo_url = 'https://api1.digitrixmedia.com/KASHEDI/api/uploads/amenity-photos/' . $filename;
    $title = $conn->real_escape_string($title);
    $description = $conn->real_escape_string($description);

    // Insert photo
    $insert_query = "INSERT INTO amenity_photos (title, photo_url, description) VALUES ('$title', '$photo_url', '$description')";

    if (!$conn->query($insert_query)) {
        http_response_code(500);
        echo json_encode(['error' => 'Database insert failed']);
        exit();
    }

    $photo_id = $conn->insert_id;

    // Insert mappings
    $amenity_ids = json_decode($amenity_ids, true);
    if (is_array($amenity_ids) && !empty($amenity_ids)) {
        foreach ($amenity_ids as $amenity_id) {
            $amenity_id = intval($amenity_id);
            $mapping_query = "INSERT INTO amenity_photo_mapping (photo_id, amenity_id) VALUES ($photo_id, $amenity_id)";
            $conn->query($mapping_query);
        }
    }

    // Log for debugging
    error_log("Photo saved: ID=$photo_id, URL=$photo_url, File=$filepath, Exists=" . (file_exists($filepath) ? 'YES' : 'NO'));

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'photo_id' => $photo_id,
        'photo_url' => $photo_url,
        'file_path' => $filepath,
        'file_exists' => file_exists($filepath),
        'message' => 'Photo uploaded with ' . count($amenity_ids) . ' amenities'
    ]);
}

// DELETE - Remove photo
elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    parse_str(file_get_contents("php://input"), $data);
    $photo_id = intval($data['photo_id'] ?? 0);

    if (!$photo_id) {
        http_response_code(400);
        echo json_encode(['error' => 'Photo ID required']);
        exit();
    }

    // Get photo
    $query = "SELECT photo_url FROM amenity_photos WHERE id = $photo_id";
    $result = $conn->query($query);

    if ($result && $result->num_rows > 0) {
        $photo = $result->fetch_assoc();

        // Delete file - extract filename from URL
        $filename = basename($photo['photo_url']);
        $file_path = __DIR__ . '/uploads/amenity-photos/' . $filename;
        if (file_exists($file_path)) {
            @unlink($file_path);
            error_log("Deleted photo file: " . $file_path);
        } else {
            error_log("Photo file not found for deletion: " . $file_path);
        }

        // Delete mappings
        $conn->query("DELETE FROM amenity_photo_mapping WHERE photo_id = $photo_id");

        // Delete photo
        $conn->query("DELETE FROM amenity_photos WHERE id = $photo_id");

        echo json_encode(['success' => true, 'message' => 'Photo deleted']);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Photo not found']);
    }
}

$conn->close();
?>
