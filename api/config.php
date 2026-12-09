<?php
// Load .env if exists, otherwise use defaults
if (file_exists(__DIR__ . '/.env')) {
    $env = parse_ini_file(__DIR__ . '/.env');
} else {
    $env = [];
}

// Database Configuration
define('DB_HOST', $env['DB_HOST'] ?? getenv('DB_HOST') ?: 'localhost');
define('DB_USER', $env['DB_USER'] ?? getenv('DB_USER') ?: 'digitrix_KASHEDI');
define('DB_PASS', $env['DB_PASS'] ?? getenv('DB_PASS') ?: 'KASHEDI@70');
define('DB_NAME', $env['DB_NAME'] ?? getenv('DB_NAME') ?: 'digitrix_KASHEDI');
define('DB_PORT', $env['DB_PORT'] ?? getenv('DB_PORT') ?: 3306);

// API Settings
define('API_VERSION', '1.0');
define('UPLOAD_DIR', dirname(__DIR__) . '/uploads/');  // /KASHEDI/uploads/
define('UPLOAD_URL', 'https://api1.digitrixmedia.com/KASHEDI/uploads/');  // Public URL for links

// CORS Headers - Allow all origins (for development)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, Accept');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');
header('Access-Control-Max-Age: 86400');

// Disable caching for API responses
header('Cache-Control: no-cache, no-store, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(json_encode(['status' => 'ok']));
}

// Database Connection
class Database {
    private static $instance = null;
    private $connection = null;

    private function __construct() {
        $this->connection = new mysqli(
            DB_HOST,
            DB_USER,
            DB_PASS,
            DB_NAME,
            DB_PORT
        );

        if ($this->connection->connect_error) {
            http_response_code(500);
            die(json_encode(['error' => 'Database connection failed: ' . $this->connection->connect_error]));
        }

        $this->connection->set_charset('utf8mb4');
    }

    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getConnection() {
        return $this->connection;
    }

    public function query($sql, $types = '', $params = []) {
        $stmt = $this->connection->prepare($sql);

        if (!empty($params) && !empty($types)) {
            $stmt->bind_param($types, ...$params);
        }

        if (!$stmt->execute()) {
            return ['error' => $stmt->error];
        }

        return $stmt->get_result();
    }
}

// API Response Helper
function sendResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit;
}

// Error Handler
set_error_handler(function($errno, $errstr) {
    sendResponse(['error' => $errstr], 500);
});
?>
