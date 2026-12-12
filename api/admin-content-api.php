<?php
// Enquiries, Gallery and Site settings API.
// Tables are created automatically on first use, so no separate SQL step is needed.
require_once __DIR__ . '/config.php';

header('Content-Type: application/json');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

$action = $_GET['action'] ?? '';
$db = Database::getInstance()->getConnection();

function input() {
  return json_decode(file_get_contents('php://input'), true) ?: [];
}

$db->query("CREATE TABLE IF NOT EXISTS enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(100) NOT NULL,
  message TEXT,
  preferred_contact VARCHAR(50) DEFAULT '',
  interest VARCHAR(255) DEFAULT '',
  status ENUM('new','contacted','resolved') DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)");
$db->query("CREATE TABLE IF NOT EXISTS gallery_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  src VARCHAR(500) NOT NULL,
  alt VARCHAR(255) NOT NULL,
  span ENUM('wide','tall','square') DEFAULT 'square',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)");
$db->query("CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(100) PRIMARY KEY,
  setting_value TEXT
)");

try {
  // ===== ENQUIRIES =====
  if ($action === 'enquiry-create') {
    $d = input();
    $name = trim($d['name'] ?? '');
    $email = trim($d['email'] ?? '');
    $phone = trim($d['phone'] ?? '');
    if ($name === '' || $email === '' || $phone === '') {
      sendResponse(['success' => false, 'error' => 'Name, phone and email are required'], 422);
    }
    $message = $d['message'] ?? '';
    $pref = $d['preferredContact'] ?? '';
    $interest = $d['interest'] ?? '';
    $stmt = $db->prepare('INSERT INTO enquiries (name, email, phone, message, preferred_contact, interest) VALUES (?, ?, ?, ?, ?, ?)');
    $stmt->bind_param('ssssss', $name, $email, $phone, $message, $pref, $interest);
    $stmt->execute();
    sendResponse(['success' => true]);
  }

  if ($action === 'enquiry-list') {
    $rows = [];
    $res = $db->query("SELECT id, name, email, phone, message, preferred_contact, interest, status, DATE(created_at) AS date FROM enquiries ORDER BY created_at DESC, id DESC");
    while ($r = $res->fetch_assoc()) {
      $r['id'] = (string)$r['id'];
      $rows[] = $r;
    }
    sendResponse(['success' => true, 'data' => $rows]);
  }

  if ($action === 'enquiry-status') {
    $d = input();
    $id = (int)($d['id'] ?? 0);
    $status = $d['status'] ?? '';
    if (!in_array($status, ['new', 'contacted', 'resolved'], true)) {
      sendResponse(['success' => false, 'error' => 'Invalid status'], 400);
    }
    $stmt = $db->prepare('UPDATE enquiries SET status = ? WHERE id = ?');
    $stmt->bind_param('si', $status, $id);
    $stmt->execute();
    sendResponse(['success' => true]);
  }

  // ===== GALLERY =====
  if ($action === 'gallery-list') {
    $rows = [];
    $res = $db->query('SELECT id, src, alt, span, DATE(created_at) AS uploadDate FROM gallery_items ORDER BY id DESC');
    while ($r = $res->fetch_assoc()) {
      $r['id'] = (string)$r['id'];
      $rows[] = $r;
    }
    sendResponse(['success' => true, 'data' => $rows]);
  }

  if ($action === 'gallery-add') {
    $d = input();
    $photo = $d['photo'] ?? '';
    $alt = trim($d['alt'] ?? '');
    $span = in_array($d['span'] ?? '', ['wide', 'tall', 'square'], true) ? $d['span'] : 'square';
    if ($alt === '') {
      sendResponse(['success' => false, 'error' => 'Description is required'], 400);
    }
    if (!preg_match('/^data:image\/(jpeg|jpg|png|webp);base64,/', $photo, $m)) {
      sendResponse(['success' => false, 'error' => 'Invalid image'], 400);
    }
    $bytes = base64_decode(preg_replace('/^data:image\/\w+;base64,/', '', $photo), true);
    if ($bytes === false || strlen($bytes) > 8 * 1024 * 1024) {
      sendResponse(['success' => false, 'error' => 'Image is invalid or too large'], 400);
    }
    $dir = UPLOAD_DIR . 'gallery';
    if (!is_dir($dir)) mkdir($dir, 0755, true);
    $filename = 'g_' . time() . rand(1000, 9999) . '.' . ($m[1] === 'jpeg' ? 'jpg' : $m[1]);
    if (file_put_contents($dir . '/' . $filename, $bytes) === false) {
      throw new Exception('Could not save image on the server');
    }
    $src = UPLOAD_URL . 'gallery/' . $filename;
    $stmt = $db->prepare('INSERT INTO gallery_items (src, alt, span) VALUES (?, ?, ?)');
    $stmt->bind_param('sss', $src, $alt, $span);
    $stmt->execute();
    sendResponse(['success' => true, 'id' => (string)$db->insert_id, 'src' => $src]);
  }

  if ($action === 'gallery-delete') {
    $d = input();
    $id = (int)($d['id'] ?? 0);
    $stmt = $db->prepare('SELECT src FROM gallery_items WHERE id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    if ($row) {
      $file = UPLOAD_DIR . 'gallery/' . basename($row['src']);
      if (is_file($file)) @unlink($file);
    }
    $stmt = $db->prepare('DELETE FROM gallery_items WHERE id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    sendResponse(['success' => true]);
  }

  // ===== SETTINGS =====
  if ($action === 'settings-get') {
    $out = [];
    $res = $db->query('SELECT setting_key, setting_value FROM site_settings');
    while ($r = $res->fetch_assoc()) {
      $out[$r['setting_key']] = $r['setting_value'];
    }
    sendResponse(['success' => true, 'data' => $out]);
  }

  if ($action === 'settings-save') {
    $d = input();
    $allowed = ['siteName', 'adminEmail', 'contactPhone', 'maintenanceMode'];
    $stmt = $db->prepare('INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)');
    foreach ($allowed as $key) {
      if (!array_key_exists($key, $d)) continue;
      $val = is_bool($d[$key]) ? ($d[$key] ? '1' : '0') : (string)$d[$key];
      $stmt->bind_param('ss', $key, $val);
      $stmt->execute();
    }
    sendResponse(['success' => true]);
  }

  sendResponse(['success' => false, 'error' => 'Unknown action'], 400);
} catch (Exception $e) {
  sendResponse(['success' => false, 'error' => $e->getMessage()], 500);
}
