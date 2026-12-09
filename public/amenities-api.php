<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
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

$method = $_SERVER['REQUEST_METHOD'];
$request = $_GET['action'] ?? '';

try {
    switch ($method) {
        case 'GET':
            getAmenities($conn);
            break;

        case 'POST':
            addAmenity($conn);
            break;

        case 'PUT':
            updateAmenity($conn);
            break;

        case 'DELETE':
            deleteAmenity($conn);
            break;

        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

$conn->close();

function getAmenities($conn) {
    $result = $conn->query("SELECT * FROM masterplan_amenities ORDER BY id ASC");

    if (!$result) {
        http_response_code(500);
        echo json_encode(['error' => 'Query failed: ' . $conn->error]);
        return;
    }

    $amenities = [];
    while ($row = $result->fetch_assoc()) {
        $amenities[] = $row;
    }

    echo json_encode($amenities);
}

function addAmenity($conn) {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['label']) || !isset($data['cx']) || !isset($data['cy']) || !isset($data['type'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing required fields: label, cx, cy, type']);
        return;
    }

    $label = $conn->real_escape_string($data['label']);
    $cx = intval($data['cx']);
    $cy = intval($data['cy']);
    $type = $conn->real_escape_string($data['type']);

    $query = "INSERT INTO masterplan_amenities (label, cx, cy, type) VALUES ('$label', $cx, $cy, '$type')";

    if (!$conn->query($query)) {
        http_response_code(500);
        echo json_encode(['error' => 'Insert failed: ' . $conn->error]);
        return;
    }

    http_response_code(201);
    echo json_encode(['success' => true, 'id' => $conn->insert_id]);
}

function updateAmenity($conn) {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing amenity ID']);
        return;
    }

    $id = intval($data['id']);
    $updates = [];

    if (isset($data['label'])) {
        $label = $conn->real_escape_string($data['label']);
        $updates[] = "label = '$label'";
    }
    if (isset($data['cx'])) {
        $cx = intval($data['cx']);
        $updates[] = "cx = $cx";
    }
    if (isset($data['cy'])) {
        $cy = intval($data['cy']);
        $updates[] = "cy = $cy";
    }
    if (isset($data['type'])) {
        $type = $conn->real_escape_string($data['type']);
        $updates[] = "type = '$type'";
    }

    if (empty($updates)) {
        http_response_code(400);
        echo json_encode(['error' => 'No fields to update']);
        return;
    }

    $updateStr = implode(', ', $updates);
    $query = "UPDATE masterplan_amenities SET $updateStr WHERE id = $id";

    if (!$conn->query($query)) {
        http_response_code(500);
        echo json_encode(['error' => 'Update failed: ' . $conn->error]);
        return;
    }

    echo json_encode(['success' => true, 'message' => 'Amenity updated']);
}

function deleteAmenity($conn) {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing amenity ID']);
        return;
    }

    $id = intval($data['id']);
    $query = "DELETE FROM masterplan_amenities WHERE id = $id";

    if (!$conn->query($query)) {
        http_response_code(500);
        echo json_encode(['error' => 'Delete failed: ' . $conn->error]);
        return;
    }

    echo json_encode(['success' => true, 'message' => 'Amenity deleted']);
}
?>
