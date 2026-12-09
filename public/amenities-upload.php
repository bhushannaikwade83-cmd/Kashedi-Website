<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database connection
$host = 'localhost';
$user = 'root';
$pass = '';
$db = 'kashedi_db';

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed: ' . $conn->connect_error]);
    exit();
}

$request_method = $_SERVER['REQUEST_METHOD'];

// Handle image upload
if ($request_method === 'POST') {

    // Check if file exists
    if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(['error' => 'No file uploaded or upload error']);
        $conn->close();
        exit();
    }

    $amenity_id = $_POST['amenity_id'] ?? null;

    if (!$amenity_id) {
        http_response_code(400);
        echo json_encode(['error' => 'Amenity ID required']);
        $conn->close();
        exit();
    }

    $file = $_FILES['file'];
    $filename = basename($file['name']);
    $file_ext = strtolower(pathinfo($filename, PATHINFO_EXTENSION));

    // Validate file type
    $allowed_ext = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    if (!in_array($file_ext, $allowed_ext)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid file type. Only ' . implode(', ', $allowed_ext) . ' allowed']);
        $conn->close();
        exit();
    }

    // Create uploads directory if not exists
    $upload_dir = __DIR__ . '/uploads/amenities/';
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0755, true);
    }

    // Generate unique filename
    $new_filename = 'amenity-' . $amenity_id . '-' . time() . '.' . $file_ext;
    $upload_path = $upload_dir . $new_filename;

    // Move uploaded file
    if (!move_uploaded_file($file['tmp_name'], $upload_path)) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to save file']);
        $conn->close();
        exit();
    }

    // Build image URL (adjust based on your server)
    $image_url = '/uploads/amenities/' . $new_filename;

    // Update database
    $amenity_id = intval($amenity_id);
    $image_url = $conn->real_escape_string($image_url);

    $update_query = "UPDATE masterplan_amenities SET image_url = '$image_url' WHERE id = $amenity_id";

    if ($conn->query($update_query)) {
        // Get amenity label
        $select_query = "SELECT label FROM masterplan_amenities WHERE id = $amenity_id";
        $result = $conn->query($select_query);
        $amenity = $result->fetch_assoc();

        http_response_code(200);
        echo json_encode([
            'success' => true,
            'image_url' => $image_url,
            'label' => $amenity['label'] ?? 'Amenity',
            'message' => 'Image uploaded successfully'
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Database update failed: ' . $conn->error]);
    }
}

// Handle GET - fetch amenity with image
elseif ($request_method === 'GET') {
    $amenity_id = $_GET['id'] ?? null;

    if ($amenity_id) {
        $amenity_id = intval($amenity_id);
        $query = "SELECT * FROM masterplan_amenities WHERE id = $amenity_id";
        $result = $conn->query($query);

        if ($result && $result->num_rows > 0) {
            $amenity = $result->fetch_assoc();
            echo json_encode($amenity);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Amenity not found']);
        }
    } else {
        // Get all amenities
        $query = "SELECT * FROM masterplan_amenities ORDER BY id ASC";
        $result = $conn->query($query);

        if ($result) {
            $amenities = [];
            while ($row = $result->fetch_assoc()) {
                $amenities[] = $row;
            }
            echo json_encode($amenities);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Query failed']);
        }
    }
}

// Handle DELETE - remove image
elseif ($request_method === 'DELETE') {
    parse_str(file_get_contents("php://input"), $data);
    $amenity_id = $data['id'] ?? null;

    if (!$amenity_id) {
        http_response_code(400);
        echo json_encode(['error' => 'Amenity ID required']);
        $conn->close();
        exit();
    }

    $amenity_id = intval($amenity_id);

    // Get current image
    $query = "SELECT image_url FROM masterplan_amenities WHERE id = $amenity_id";
    $result = $conn->query($query);

    if ($result && $result->num_rows > 0) {
        $amenity = $result->fetch_assoc();

        // Delete file if exists
        if ($amenity['image_url']) {
            $file_path = __DIR__ . $amenity['image_url'];
            if (file_exists($file_path)) {
                unlink($file_path);
            }
        }

        // Clear database
        $update_query = "UPDATE masterplan_amenities SET image_url = NULL WHERE id = $amenity_id";

        if ($conn->query($update_query)) {
            echo json_encode(['success' => true, 'message' => 'Image deleted']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Database update failed']);
        }
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Amenity not found']);
    }
}

else {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
}

$conn->close();
?>
