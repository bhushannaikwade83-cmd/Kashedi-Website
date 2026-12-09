<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Simple debug test
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);

    // Log everything
    file_put_contents('/home/digitrix/public_html/KASHEDI/api/debug.log',
        date('Y-m-d H:i:s') . " - Input: " . $input . "\n", FILE_APPEND);

    if (!$data || !isset($data['id']) || !isset($data['status'])) {
        echo json_encode(['error' => 'Invalid input', 'data' => $data]);
        exit;
    }

    try {
        // Try direct mysqli connection
        $conn = new mysqli('localhost', 'digitrix_KASHEDI', 'KASHEDI@70', 'digitrix_KASHEDI');

        if ($conn->connect_error) {
            echo json_encode(['error' => 'DB Connection failed: ' . $conn->connect_error]);
            exit;
        }

        file_put_contents('/home/digitrix/public_html/KASHEDI/api/debug.log',
            date('Y-m-d H:i:s') . " - Connected to DB\n", FILE_APPEND);

        $id = $data['id'];
        $status = $data['status'];

        // Check if plot exists
        $check = $conn->query("SELECT id FROM plots WHERE id = '$id'");
        if (!$check || $check->num_rows === 0) {
            echo json_encode(['error' => 'Plot not found', 'plot_id' => $id]);
            exit;
        }

        file_put_contents('/home/digitrix/public_html/KASHEDI/api/debug.log',
            date('Y-m-d H:i:s') . " - Plot found: $id, status: $status\n", FILE_APPEND);

        // Update
        $result = $conn->query("UPDATE plots SET status = '$status' WHERE id = '$id'");

        if ($result) {
            echo json_encode(['success' => true, 'message' => 'Updated', 'affected_rows' => $conn->affected_rows]);
            file_put_contents('/home/digitrix/public_html/KASHEDI/api/debug.log',
                date('Y-m-d H:i:s') . " - Update successful\n", FILE_APPEND);
        } else {
            echo json_encode(['error' => 'Update failed: ' . $conn->error]);
            file_put_contents('/home/digitrix/public_html/KASHEDI/api/debug.log',
                date('Y-m-d H:i:s') . " - Update failed: " . $conn->error . "\n", FILE_APPEND);
        }

        $conn->close();

    } catch (Exception $e) {
        echo json_encode(['error' => $e->getMessage()]);
        file_put_contents('/home/digitrix/public_html/KASHEDI/api/debug.log',
            date('Y-m-d H:i:s') . " - Exception: " . $e->getMessage() . "\n", FILE_APPEND);
    }
} else {
    echo json_encode(['error' => 'Method not allowed']);
}
?>
