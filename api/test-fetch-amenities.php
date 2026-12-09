<?php
header('Content-Type: application/json');

require_once './config.php';

try {
    $database = Database::getInstance();

    echo "=== FETCHING ALL AMENITIES FROM DATABASE ===\n\n";

    // Get total count
    $countResult = $database->query("SELECT COUNT(*) as total FROM masterplan_amenities");
    $countRow = $countResult->fetch_assoc();
    echo "Total Amenities: " . $countRow['total'] . "\n";
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";

    // Fetch all amenities
    $result = $database->query("SELECT id, label, cx, cy, type FROM masterplan_amenities ORDER BY id ASC");

    if ($result) {
        $amenities = [];
        $typeCount = ['facility' => 0, 'entry' => 0, 'green' => 0, 'other' => 0];

        while ($row = $result->fetch_assoc()) {
            $amenities[] = $row;
            if (isset($typeCount[$row['type']])) {
                $typeCount[$row['type']]++;
            }

            echo sprintf(
                "ID: %-3d | Label: %-35s | Coord: (%-8.2f, %-8.2f) | Type: %-10s\n",
                $row['id'],
                $row['label'],
                $row['cx'],
                $row['cy'],
                $row['type']
            );
        }

        echo "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
        echo "\n=== TYPE SUMMARY ===\n";
        echo "🏢 Facilities: " . $typeCount['facility'] . "\n";
        echo "🚪 Entries: " . $typeCount['entry'] . "\n";
        echo "🌳 Green Areas: " . $typeCount['green'] . "\n";
        echo "📍 Others: " . $typeCount['other'] . "\n";

        echo "\n✅ All amenities fetched successfully!\n";
        echo "\nJSON Output:\n";
        echo json_encode($amenities, JSON_PRETTY_PRINT);

    } else {
        echo "❌ Error fetching amenities from database\n";
    }

} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage();
}
?>
