<?php
require_once './config.php';

$database = Database::getInstance();

// Read kashediPlan.ts and extract plot data
$plotsData = <<<'JS'
// Paste all kashediPlots array from kashediPlan.ts here
// Format: { id: "p1", plotNo: 1, areaSqMt: 1541.3, cluster: "red", cx: 1520.3, cy: 1198.4, points: [[...]] }
JS;

// Convert and insert plots
try {
    // Example: Manual insertion for verification
    $result = $database->query(
        "INSERT INTO plots (id, plot_no, area_sq_mt, cluster, cx, cy, points, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        'sidiiddis',
        ['p1', 1, 1541.30, 'red', 1520.30, 1198.40, json_encode([[1640.2,1337.8],[1636.7,1235.2]]), 'available']
    );

    sendResponse(['success' => true, 'message' => 'Plots imported successfully']);
} catch (Exception $e) {
    sendResponse(['error' => $e->getMessage()], 500);
}
?>
