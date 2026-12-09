<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "🔍 Debugging Villas API...\n\n";

// Test config
echo "1️⃣ Testing config.php...\n";
if (file_exists('./config.php')) {
    echo "✅ config.php exists\n";
    require_once './config.php';
    echo "✅ config.php loaded\n";
} else {
    echo "❌ config.php NOT FOUND\n";
    exit;
}

// Test database connection
echo "\n2️⃣ Testing database connection...\n";
try {
    $db = Database::getInstance()->getConnection();
    echo "✅ Database connected\n";
} catch (Exception $e) {
    echo "❌ Database error: " . $e->getMessage() . "\n";
    exit;
}

// Check tables
echo "\n3️⃣ Checking tables...\n";
$tables = ['villas', 'villa_photos'];
foreach ($tables as $table) {
    $result = $db->query("SHOW TABLES LIKE '$table'");
    if ($result && $result->num_rows > 0) {
        echo "✅ Table '$table' exists\n";
    } else {
        echo "❌ Table '$table' NOT FOUND\n";
    }
}

// Try to fetch villas
echo "\n4️⃣ Testing villas query...\n";
try {
    $result = $db->query('SELECT * FROM villas LIMIT 1');
    if ($result) {
        $count = $result->num_rows;
        echo "✅ Query successful - $count villa(s) found\n";
    }
} catch (Exception $e) {
    echo "❌ Query error: " . $e->getMessage() . "\n";
}

echo "\n✅ Debug complete! If all checks passed, villas.php should work.\n";
?>
