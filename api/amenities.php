<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Max-Age: 3600');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/config.php';

try {
    $database = Database::getInstance();

    // GET all amenities
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $result = $database->query("SELECT * FROM masterplan_amenities ORDER BY id ASC");

        if ($result) {
            $amenities = [];
            while ($row = $result->fetch_assoc()) {
                $amenities[] = $row;
            }
            echo json_encode($amenities);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to fetch amenities']);
        }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
