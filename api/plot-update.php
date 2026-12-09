<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$conn = new mysqli('localhost', 'digitrix_KASHEDI', 'KASHEDI@70', 'digitrix_KASHEDI');

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);

    if (!$data || !isset($data['id']) || !isset($data['status'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing id or status']);
        exit;
    }

    $id = $conn->real_escape_string($data['id']);
    $status = $conn->real_escape_string($data['status']);

    if (!in_array($status, ['available', 'sold', 'reserved'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid status']);
        exit;
    }

    // Get current status
    $check = $conn->query("SELECT id, status FROM plots WHERE id = '$id'");
    if (!$check || $check->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Plot not found']);
        exit;
    }

    $plot = $check->fetch_assoc();
    $currentStatus = $plot['status'];

    if ($currentStatus === $status) {
        // Already has this status
        http_response_code(200);
        echo json_encode(['success' => true, 'message' => 'Plot already has this status', 'current_status' => $currentStatus]);
        exit;
    }

    // Update status
    $result = $conn->query("UPDATE plots SET status = '$status' WHERE id = '$id'");

    if ($result && $conn->affected_rows > 0) {
        http_response_code(200);
        echo json_encode(['success' => true, 'message' => 'Plot status updated', 'old_status' => $currentStatus, 'new_status' => $status]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to update: ' . $conn->error, 'debug' => ['affected_rows' => $conn->affected_rows]]);
    }

    $conn->close();
}
?>
