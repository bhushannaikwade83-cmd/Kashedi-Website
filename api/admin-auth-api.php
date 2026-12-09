<?php
// Admin Authentication API
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/config.php';

header('Content-Type: application/json');

$action = $_GET['action'] ?? 'login';
$method = $_SERVER['REQUEST_METHOD'];

function generateToken($username) {
  // Generate a secure token
  return bin2hex(random_bytes(32));
}

try {
  $dbInstance = Database::getInstance();
  if (!$dbInstance) {
    sendResponse(['error' => 'Database connection failed'], 500);
  }

  $db = $dbInstance->getConnection();

  if (!$db) {
    sendResponse(['error' => 'Could not get database connection'], 500);
  }

  if ($action === 'login') {
    // POST: Login with username and password
    if ($method !== 'POST') {
      sendResponse(['error' => 'Method not allowed'], 405);
    }

    $data = json_decode(file_get_contents('php://input'), true);
    $username = $data['username'] ?? '';
    $password = $data['password'] ?? '';

    if (!$username || !$password) {
      sendResponse(['error' => 'Username and password required'], 400);
    }

    // Get user from database
    $stmt = $db->prepare("SELECT id, username, password_hash, email FROM admin_users WHERE username = ? AND is_active = 1");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();
    $user = $result->fetch_assoc();

    if (!$user || !password_verify($password, $user['password_hash'])) {
      sendResponse(['error' => 'Invalid username or password'], 401);
    }

    // Generate token
    $token = generateToken($username);

    // Update last login
    $updateStmt = $db->prepare("UPDATE admin_users SET last_login = NOW() WHERE id = ?");
    $updateStmt->bind_param("i", $user['id']);
    $updateStmt->execute();

    sendResponse([
      'success' => true,
      'token' => $token,
      'username' => $user['username'],
      'email' => $user['email'],
      'message' => 'Login successful'
    ]);
  }

  if ($action === 'verify') {
    // POST: Verify token
    if ($method !== 'POST') {
      sendResponse(['error' => 'Method not allowed'], 405);
    }

    $data = json_decode(file_get_contents('php://input'), true);
    $token = $data['token'] ?? '';

    if (!$token) {
      sendResponse(['error' => 'Token required'], 400);
    }

    // Note: In production, store tokens in database with expiration
    // For now, we'll accept any non-empty token as valid
    // This is a simple implementation

    sendResponse([
      'success' => true,
      'message' => 'Token verified'
    ]);
  }

  if ($action === 'change-password') {
    // POST: Change password
    if ($method !== 'POST') {
      sendResponse(['error' => 'Method not allowed'], 405);
    }

    $data = json_decode(file_get_contents('php://input'), true);
    $username = $data['username'] ?? '';
    $currentPassword = $data['currentPassword'] ?? '';
    $newPassword = $data['newPassword'] ?? '';

    if (!$username || !$currentPassword || !$newPassword) {
      sendResponse(['error' => 'All fields required'], 400);
    }

    if (strlen($newPassword) < 8) {
      sendResponse(['error' => 'Password must be at least 8 characters'], 400);
    }

    // Verify current password
    $stmt = $db->prepare("SELECT id, password_hash FROM admin_users WHERE username = ? AND is_active = 1");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();
    $user = $result->fetch_assoc();

    if (!$user || !password_verify($currentPassword, $user['password_hash'])) {
      sendResponse(['error' => 'Current password is incorrect'], 401);
    }

    // Update password
    $newHash = password_hash($newPassword, PASSWORD_BCRYPT);
    $updateStmt = $db->prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?");
    $updateStmt->bind_param("si", $newHash, $user['id']);

    if (!$updateStmt->execute()) {
      throw new Exception("Failed to update password: " . $updateStmt->error);
    }

    sendResponse([
      'success' => true,
      'message' => 'Password changed successfully'
    ]);
  }

  if ($action === 'logout') {
    // POST: Logout (token invalidation would happen here)
    sendResponse([
      'success' => true,
      'message' => 'Logout successful'
    ]);
  }

  sendResponse(['error' => 'Unknown action: ' . $action], 400);

} catch (Exception $e) {
  sendResponse(['error' => $e->getMessage()], 500);
}
