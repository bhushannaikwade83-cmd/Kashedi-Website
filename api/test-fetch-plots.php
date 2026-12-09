<?php
header('Content-Type: application/json');

require_once './config.php';

try {
    $database = Database::getInstance();

    echo "=== FETCHING ALL PLOTS FROM DATABASE ===\n\n";

    // Get total count
    $countResult = $database->query("SELECT COUNT(*) as total FROM plots");
    $countRow = $countResult->fetch_assoc();
    echo "Total Plots: " . $countRow['total'] . "\n";
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";

    // Fetch all plots
    $result = $database->query("SELECT id, plot_no, area_sq_mt, cluster, status FROM plots ORDER BY plot_no ASC");

    if ($result) {
        $plots = [];
        $statusCount = ['available' => 0, 'sold' => 0, 'reserved' => 0];
        $clusterCount = ['red' => 0, 'orange' => 0, 'white' => 0];

        while ($row = $result->fetch_assoc()) {
            $plots[] = $row;
            $statusCount[$row['status']]++;
            $clusterCount[$row['cluster']]++;

            echo sprintf(
                "Plot #%-3d | ID: %-6s | Area: %8.2f sq.mt | Cluster: %-8s | Status: %-10s\n",
                $row['plot_no'],
                $row['id'],
                $row['area_sq_mt'],
                $row['cluster'],
                $row['status']
            );
        }

        echo "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
        echo "\n=== STATUS SUMMARY ===\n";
        echo "✅ Available: " . $statusCount['available'] . "\n";
        echo "🔴 Sold: " . $statusCount['sold'] . "\n";
        echo "🟡 Reserved: " . $statusCount['reserved'] . "\n";

        echo "\n=== CLUSTER DISTRIBUTION ===\n";
        echo "🔴 Red Cluster: " . $clusterCount['red'] . "\n";
        echo "🟠 Orange Cluster: " . $clusterCount['orange'] . "\n";
        echo "⚪ White Cluster: " . $clusterCount['white'] . "\n";

        echo "\n✅ All plots fetched successfully!\n";
        echo "\nJSON Output:\n";
        echo json_encode($plots, JSON_PRETTY_PRINT);

    } else {
        echo "❌ Error fetching plots from database\n";
    }

} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage();
}
?>
