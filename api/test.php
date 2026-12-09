<?php
require_once './config.php';

echo json_encode([
    'status' => 'ok',
    'message' => 'API is working',
    'timestamp' => date('Y-m-d H:i:s')
]);
?>
