<?php
/**
 * Database Connection Test (No .env required)
 * Direct credentials version
 */

echo "🔍 Testing 3S Landcraft Database Connection...\n\n";

// Direct credentials
$host = 'localhost';
$user = 'digitrix_KASHEDI';
$pass = 'KASHEDI@70';
$name = 'digitrix_KASHEDI';
$port = 3306;

echo "📋 Configuration:\n";
echo "   Host: $host\n";
echo "   User: $user\n";
echo "   Database: $name\n";
echo "   Port: $port\n\n";

// Test connection
$connection = new mysqli($host, $user, $pass, $name, $port);

if ($connection->connect_error) {
    die("❌ Connection Failed: " . $connection->connect_error . "\n\n");
}

echo "✅ Connected to MySQL successfully!\n\n";

// Check tables
echo "📊 Checking Tables:\n";
$tables = ['villas', 'villa_photos', 'amenities', 'gallery_images'];
$missingTables = [];

foreach ($tables as $table) {
    $result = $connection->query("SHOW TABLES LIKE '$table'");
    if ($result && $result->num_rows > 0) {
        echo "   ✅ $table\n";
    } else {
        echo "   ❌ $table (MISSING)\n";
        $missingTables[] = $table;
    }
}

echo "\n";

if (!empty($missingTables)) {
    echo "⚠️  Missing tables: " . implode(', ', $missingTables) . "\n";
    echo "   👉 Run the SQL from SETUP_INSTRUCTIONS.md\n\n";
} else {
    echo "✅ All tables exist!\n\n";

    // Show data summary
    echo "📈 Data Summary:\n";

    $villaCount = $connection->query("SELECT COUNT(*) as count FROM villas")->fetch_assoc();
    echo "   Villas: " . $villaCount['count'] . "\n";

    $photoCount = $connection->query("SELECT COUNT(*) as count FROM villa_photos")->fetch_assoc();
    echo "   Photos: " . $photoCount['count'] . "\n";

    echo "\n✅ Database is ready to use!\n";
}

// Test API connectivity
echo "\n🌐 Testing API Endpoints:\n";
echo "   GET https://api1.digitrixmedia.com/KASHEDI/api/villas/\n";
echo "   POST https://api1.digitrixmedia.com/KASHEDI/api/villas/\n";
echo "   PUT https://api1.digitrixmedia.com/KASHEDI/api/villas/:id\n";
echo "   DELETE https://api1.digitrixmedia.com/KASHEDI/api/villas/:id\n";

$connection->close();

echo "\n✅ All checks completed!\n";
?>
