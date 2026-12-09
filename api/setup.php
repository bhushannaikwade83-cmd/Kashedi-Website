<?php
/**
 * 3S Landcraft Database Setup Script
 * Run this once to create the database and tables
 */

// Load environment variables
if (file_exists('.env')) {
    $env = parse_ini_file('.env');
    foreach ($env as $key => $value) {
        define($key, $value);
    }
} else {
    define('DB_HOST', 'localhost');
    define('DB_USER', 'root');
    define('DB_PASS', '');
    define('DB_NAME', '3s_landcraft');
    define('DB_PORT', 3306);
}

echo "🚀 Starting 3S Landcraft Database Setup...\n\n";

// Connect to MySQL (without database selected)
$connection = new mysqli(DB_HOST, DB_USER, DB_PASS, '', DB_PORT);

if ($connection->connect_error) {
    die("❌ Connection failed: " . $connection->connect_error . "\n");
}

echo "✅ Connected to MySQL Server\n";

// Create database if it doesn't exist
$dbName = DB_NAME;
$createDbQuery = "CREATE DATABASE IF NOT EXISTS `$dbName` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci";

if ($connection->query($createDbQuery)) {
    echo "✅ Database '$dbName' created/exists\n";
} else {
    die("❌ Failed to create database: " . $connection->error . "\n");
}

// Select the database
if (!$connection->select_db($dbName)) {
    die("❌ Failed to select database: " . $connection->error . "\n");
}

echo "✅ Selected database '$dbName'\n\n";

// Read and execute the SQL schema
$sqlFile = dirname(__FILE__) . '/database.sql';

if (!file_exists($sqlFile)) {
    die("❌ database.sql not found at $sqlFile\n");
}

$sql = file_get_contents($sqlFile);
$statements = array_filter(array_map('trim', explode(';', $sql)));

$tablesCreated = 0;
foreach ($statements as $statement) {
    if (empty($statement)) continue;

    if ($connection->query($statement)) {
        $tablesCreated++;
        // Extract table name from CREATE TABLE statement
        if (preg_match('/CREATE TABLE.*?`?(\w+)`?/i', $statement, $matches)) {
            echo "✅ Created/verified table: {$matches[1]}\n";
        }
    } else {
        echo "⚠️  Error executing statement: " . $connection->error . "\n";
        echo "   Statement: " . substr($statement, 0, 100) . "...\n";
    }
}

echo "\n✅ Database setup completed!\n";
echo "📊 Tables created/verified: $tablesCreated\n\n";

// Optional: Insert sample data
echo "Would you like to insert sample data? (Enter 'yes' to continue): ";
$handle = fopen("php://stdin", "r");
$input = trim(fgets($handle));
fclose($handle);

if (strtolower($input) === 'yes') {
    insertSampleData($connection);
}

$connection->close();
echo "\n✅ Setup complete! Your database is ready.\n";

function insertSampleData($connection) {
    echo "\n📝 Inserting sample villa data...\n";

    $villas = [
        [
            'id' => 'V001',
            'name' => 'Himalayan Bliss',
            'size' => '4,500 sqft',
            'price' => '₹2.5 Cr',
            'orientation' => 'East-facing',
            'status' => 'available',
            'description' => 'Premium villa with mountain view, overlooking the valley'
        ],
        [
            'id' => 'V002',
            'name' => 'Valley View',
            'size' => '4,200 sqft',
            'price' => '₹2.3 Cr',
            'orientation' => 'West-facing',
            'status' => 'booked',
            'description' => 'Luxury villa with sunset views'
        ],
        [
            'id' => 'V003',
            'name' => 'Sunset Peak',
            'size' => '4,800 sqft',
            'price' => '₹2.8 Cr',
            'orientation' => 'North-facing',
            'status' => 'available',
            'description' => 'Exclusive corner plot villa with premium amenities'
        ]
    ];

    foreach ($villas as $villa) {
        $amenities = json_encode(['Pool', 'Gym', 'Garden', 'Smart Home']);
        $stmt = $connection->prepare(
            'INSERT INTO villas (id, name, size, price, orientation, status, description, amenities)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );

        $stmt->bind_param(
            'ssssssss',
            $villa['id'],
            $villa['name'],
            $villa['size'],
            $villa['price'],
            $villa['orientation'],
            $villa['status'],
            $villa['description'],
            $amenities
        );

        if ($stmt->execute()) {
            echo "✅ Inserted villa: {$villa['name']}\n";
        } else {
            echo "❌ Failed to insert villa {$villa['name']}: " . $stmt->error . "\n";
        }

        $stmt->close();
    }
}
?>
