<?php
// About & Contact API - Database driven content management
require_once __DIR__ . '/config.php';

header('Content-Type: application/json');

$action = $_GET['action'] ?? 'list';
$method = $_SERVER['REQUEST_METHOD'];

try {
  $db = Database::getInstance()->getConnection();

  // Make sure the contact table has a map_link column (added automatically the first time).
  if (strpos($action, 'contact-') === 0) {
    $col = $db->query("SHOW COLUMNS FROM contact_settings LIKE 'map_link'");
    if ($col && $col->num_rows === 0) {
      $db->query("ALTER TABLE contact_settings ADD COLUMN map_link VARCHAR(500) DEFAULT ''");
      $db->query("UPDATE contact_settings SET map_link = 'https://maps.google.com/maps?q=Poojan+Technologies,+Shanti+shopping+center,+Mira+Road+East,+Thane+401107&ftid=0x3be7b11cc7c40a2d:0x54cb82e40bdeb84f' WHERE map_link = '' OR map_link IS NULL");
    }
  }

  // ===== ABOUT ENDPOINTS =====

  if ($action === 'about-list') {
    // GET: Get about page content (settings + blocks + people)
    $settings = $db->query("SELECT heading, intro FROM about_settings LIMIT 1")->fetch_assoc();

    $blocks = [];
    $blockResult = $db->query("SELECT block_id, kicker, title, text FROM about_blocks ORDER BY display_order ASC");
    while ($block = $blockResult->fetch_assoc()) {
      $blocks[] = $block;
    }

    $people = [];
    $peopleResult = $db->query("SELECT person_id as id, name, role, bio, photo FROM about_people ORDER BY display_order ASC");
    while ($person = $peopleResult->fetch_assoc()) {
      $people[] = $person;
    }

    sendResponse([
      'success' => true,
      'data' => [
        'heading' => $settings['heading'] ?? 'About 3S Landcraft',
        'intro' => $settings['intro'] ?? '',
        'blocks' => $blocks,
        'people' => $people
      ]
    ]);
  }

  if ($action === 'about-update-settings') {
    // POST: Update about heading and intro
    $data = json_decode(file_get_contents('php://input'), true);

    $heading = $data['heading'] ?? '';
    $intro = $data['intro'] ?? '';

    $stmt = $db->prepare("UPDATE about_settings SET heading = ?, intro = ? LIMIT 1");
    $stmt->bind_param("ss", $heading, $intro);

    if (!$stmt->execute()) {
      throw new Exception("Failed to update settings: " . $stmt->error);
    }

    sendResponse(['success' => true, 'message' => 'Settings updated']);
  }

  if ($action === 'about-add-block') {
    // POST: Add new about block
    $data = json_decode(file_get_contents('php://input'), true);

    $blockId = 'block-' . time() . rand(1000, 9999);
    $kicker = $data['kicker'] ?? '';
    $title = $data['title'] ?? '';
    $text = $data['text'] ?? '';

    $stmt = $db->prepare("INSERT INTO about_blocks (block_id, kicker, title, text, display_order) VALUES (?, ?, ?, ?, (SELECT MAX(display_order) + 1 FROM about_blocks b2))");
    $stmt->bind_param("ssss", $blockId, $kicker, $title, $text);

    if (!$stmt->execute()) {
      throw new Exception("Failed to add block: " . $stmt->error);
    }

    sendResponse(['success' => true, 'id' => $blockId]);
  }

  if ($action === 'about-update-block') {
    // POST: Update about block
    $data = json_decode(file_get_contents('php://input'), true);

    $blockId = $data['id'] ?? '';
    $kicker = $data['kicker'] ?? '';
    $title = $data['title'] ?? '';
    $text = $data['text'] ?? '';

    $stmt = $db->prepare("UPDATE about_blocks SET kicker = ?, title = ?, text = ? WHERE block_id = ?");
    $stmt->bind_param("ssss", $kicker, $title, $text, $blockId);

    if (!$stmt->execute()) {
      throw new Exception("Failed to update block: " . $stmt->error);
    }

    sendResponse(['success' => true, 'message' => 'Block updated']);
  }

  if ($action === 'about-delete-block') {
    // POST: Delete about block
    $data = json_decode(file_get_contents('php://input'), true);
    $blockId = $data['id'] ?? '';

    $stmt = $db->prepare("DELETE FROM about_blocks WHERE block_id = ?");
    $stmt->bind_param("s", $blockId);

    if (!$stmt->execute()) {
      throw new Exception("Failed to delete block: " . $stmt->error);
    }

    sendResponse(['success' => true, 'message' => 'Block deleted']);
  }

  if ($action === 'about-upload-photo') {
    // POST: { photo: "data:image/...;base64,..." } -> saves a file, returns its public URL
    $data = json_decode(file_get_contents('php://input'), true);
    $photo = $data['photo'] ?? '';

    if (!preg_match('/^data:image\/(jpeg|jpg|png|webp);base64,/', $photo, $m)) {
      sendResponse(['success' => false, 'error' => 'Invalid image'], 400);
    }
    $bytes = base64_decode(preg_replace('/^data:image\/\w+;base64,/', '', $photo), true);
    if ($bytes === false || strlen($bytes) > 5 * 1024 * 1024) {
      sendResponse(['success' => false, 'error' => 'Image is invalid or too large'], 400);
    }

    $dir = UPLOAD_DIR . 'about';
    if (!is_dir($dir)) {
      mkdir($dir, 0755, true);
    }
    $filename = 'person_' . time() . rand(1000, 9999) . '.' . ($m[1] === 'jpeg' ? 'jpg' : $m[1]);
    if (file_put_contents($dir . '/' . $filename, $bytes) === false) {
      throw new Exception('Could not save image on the server');
    }

    sendResponse(['success' => true, 'url' => UPLOAD_URL . 'about/' . $filename]);
  }

  if ($action === 'about-add-person') {
    // POST: Add team member
    $data = json_decode(file_get_contents('php://input'), true);

    $personId = 'person-' . time() . rand(1000, 9999);
    $name = $data['name'] ?? '';
    $role = $data['role'] ?? '';
    $bio = $data['bio'] ?? '';
    $photo = $data['photo'] ?? '';

    $stmt = $db->prepare("INSERT INTO about_people (person_id, name, role, bio, photo, display_order) VALUES (?, ?, ?, ?, ?, (SELECT MAX(display_order) + 1 FROM about_people p2))");
    $stmt->bind_param("sssss", $personId, $name, $role, $bio, $photo);

    if (!$stmt->execute()) {
      throw new Exception("Failed to add person: " . $stmt->error);
    }

    sendResponse(['success' => true, 'id' => $personId]);
  }

  if ($action === 'about-update-person') {
    // POST: Update team member
    $data = json_decode(file_get_contents('php://input'), true);

    $personId = $data['id'] ?? '';
    $name = $data['name'] ?? '';
    $role = $data['role'] ?? '';
    $bio = $data['bio'] ?? '';
    $photo = $data['photo'] ?? '';

    $stmt = $db->prepare("UPDATE about_people SET name = ?, role = ?, bio = ?, photo = ? WHERE person_id = ?");
    $stmt->bind_param("sssss", $name, $role, $bio, $photo, $personId);

    if (!$stmt->execute()) {
      throw new Exception("Failed to update person: " . $stmt->error);
    }

    sendResponse(['success' => true, 'message' => 'Person updated']);
  }

  if ($action === 'about-delete-person') {
    // POST: Delete team member
    $data = json_decode(file_get_contents('php://input'), true);
    $personId = $data['id'] ?? '';

    $stmt = $db->prepare("DELETE FROM about_people WHERE person_id = ?");
    $stmt->bind_param("s", $personId);

    if (!$stmt->execute()) {
      throw new Exception("Failed to delete person: " . $stmt->error);
    }

    sendResponse(['success' => true, 'message' => 'Person deleted']);
  }

  // ===== CONTACT ENDPOINTS =====

  if ($action === 'contact-list') {
    // GET: Get contact page content
    $contact = $db->query("SELECT heading, intro, phone, whatsapp, email, address, hours, map_link FROM contact_settings LIMIT 1")->fetch_assoc();

    sendResponse([
      'success' => true,
      'data' => [
        'heading' => $contact['heading'] ?? 'Enquire',
        'intro' => $contact['intro'] ?? '',
        'phone' => $contact['phone'] ?? '',
        'whatsapp' => $contact['whatsapp'] ?? '',
        'email' => $contact['email'] ?? '',
        'address' => $contact['address'] ?? '',
        'hours' => $contact['hours'] ?? '',
        'map_link' => $contact['map_link'] ?? ''
      ]
    ]);
  }

  if ($action === 'contact-update') {
    // POST: Update contact settings
    $data = json_decode(file_get_contents('php://input'), true);

    $heading = $data['heading'] ?? '';
    $intro = $data['intro'] ?? '';
    $phone = $data['phone'] ?? '';
    $whatsapp = $data['whatsapp'] ?? '';
    $email = $data['email'] ?? '';
    $address = $data['address'] ?? '';
    $hours = $data['hours'] ?? '';
    $mapLink = trim($data['map_link'] ?? '');

    $stmt = $db->prepare("UPDATE contact_settings SET heading = ?, intro = ?, phone = ?, whatsapp = ?, email = ?, address = ?, hours = ?, map_link = ? LIMIT 1");
    $stmt->bind_param("ssssssss", $heading, $intro, $phone, $whatsapp, $email, $address, $hours, $mapLink);

    if (!$stmt->execute()) {
      throw new Exception("Failed to update contact: " . $stmt->error);
    }

    sendResponse(['success' => true, 'message' => 'Contact updated']);
  }

  sendResponse(['error' => 'Unknown action: ' . $action], 400);

} catch (Exception $e) {
  sendResponse(['error' => $e->getMessage()], 500);
}
