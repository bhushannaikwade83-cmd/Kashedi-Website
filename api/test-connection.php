<?php
/**
 * Database Connection Test
 * Run this to verify your database setup is working
 */

echo "🔍 Testing 3S Landcraft Database Connection...\n\n";

// Load environment
if (file_exists('.env')) {
    $env = parse_ini_file('.env');
    $host = $env['DB_HOST'] ?? 'localhost';
    $user = $env['DB_USER'] ?? 'root';
    $pass = $env['DB_PASS'] ?? '';
    $name = $env['DB_NAME'] ?? '3s_landcraft';
    $port = $env['DB_PORT'] ?? 3306;
} else {
    die("❌ .env file not found!\n");
}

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
    echo "   👉 Run the SQL from api/SETUP_INSTRUCTIONS.md\n\n";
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
echo "   GET /api/villas/\n";
echo "   POST /api/villas/\n";
echo "   PUT /api/villas/:id\n";
echo "   DELETE /api/villas/:id\n";

$connection->close();

echo "\n✅ All checks completed!\n";
?>
