<?php
// Progress API — CRUD operations for construction progress
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? null;

// Helper to generate slug from title
function generateSlug($text) {
  return strtolower(preg_replace('/[^a-z0-9]+/i', '-', trim($text)));
}

// Resolve a step reference (public step_id like "step-123" or numeric row id) to the numeric row id
function resolveStepId($db, $ref) {
  if ($ref === null || $ref === '') return 0;
  if (is_numeric($ref)) return (int)$ref;
  $stmt = $db->prepare('SELECT id FROM progress_steps WHERE step_id = ? LIMIT 1');
  $stmt->bind_param('s', $ref);
  $stmt->execute();
  $row = $stmt->get_result()->fetch_assoc();
  return $row ? (int)$row['id'] : 0;
}

// GET /progress-api.php?action=list — Get all progress steps
if ($action === 'list') {
  try {
    $db = Database::getInstance()->getConnection();
    $result = $db->query('
      SELECT p.id, p.step_id, p.title, p.date, p.note, p.percent, p.created_at
      FROM progress_steps p
      WHERE p.is_active = 1
      ORDER BY p.display_order ASC, p.created_at ASC
    ');

    $steps = [];
    while ($row = $result->fetch_assoc()) {
      $step_id = $row['id'];
      $media_query = $db->query("
        SELECT id, media_url, media_type, alt_text
        FROM progress_media
        WHERE step_id = $step_id
        ORDER BY display_order ASC
        LIMIT 6
      ");

      $images = [];
      $videos = [];
      $mediaItems = [];
      while ($media = $media_query->fetch_assoc()) {
        $mediaItems[] = ['id' => (int)$media['id'], 'url' => $media['media_url'], 'type' => $media['media_type']];
        if ($media['media_type'] === 'video') {
          $videos[] = $media['media_url'];
        } else {
          $images[] = $media['media_url'];
        }
      }

      $steps[] = [
        'id' => $row['step_id'],
        'title' => $row['title'],
        'date' => $row['date'],
        'note' => $row['note'],
        'percent' => (int)$row['percent'],
        'photos' => $images,
        'videos' => $videos,
        'media' => $mediaItems,
      ];
    }

    sendResponse([
      'success' => true,
      'data' => $steps
    ]);
  } catch (Exception $e) {
    sendResponse(['error' => 'Failed to fetch steps: ' . $e->getMessage()], 500);
  }
}

// GET /progress-api.php?action=settings — Get progress settings
if ($action === 'settings') {
  try {
    $db = Database::getInstance()->getConnection();
    $result = $db->query('SELECT setting_key, setting_value FROM progress_settings');

    $settings = ['heading' => '', 'intro' => ''];
    while ($row = $result->fetch_assoc()) {
      $settings[$row['setting_key']] = $row['setting_value'];
    }

    sendResponse([
      'success' => true,
      'data' => $settings
    ]);
  } catch (Exception $e) {
    sendResponse(['error' => 'Failed to fetch settings: ' . $e->getMessage()], 500);
  }
}

// POST /progress-api.php?action=create — Create new progress step
if ($action === 'create') {
  try {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['title']) || empty($data['title'])) {
      sendResponse(['error' => 'Title is required'], 400);
    }

    $db = Database::getInstance()->getConnection();
    $title = $db->real_escape_string($data['title']);
    $date = $data['date'] ?? null;
    $note = $db->real_escape_string($data['note'] ?? '');
    $percent = (int)($data['percent'] ?? 0);
    $step_id = 'step-' . time() . rand(100, 999);

    $date_sql = $date ? "'" . $db->real_escape_string($date) . "'" : 'NULL';

    $insert = $db->query("
      INSERT INTO progress_steps (step_id, title, date, note, percent)
      VALUES ('$step_id', '$title', $date_sql, '$note', $percent)
    ");

    if (!$insert) {
      sendResponse(['error' => 'Failed to create step'], 500);
    }

    $step_db_id = $db->insert_id;

    sendResponse([
      'success' => true,
      'id' => $step_db_id,
      'step_id' => $step_id
    ]);
  } catch (Exception $e) {
    sendResponse(['error' => 'Error: ' . $e->getMessage()], 500);
  }
}

// POST /progress-api.php?action=update — Update progress step
if ($action === 'update') {
  try {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['id'])) {
      sendResponse(['error' => 'Step ID is required'], 400);
    }

    $db = Database::getInstance()->getConnection();
    $id = resolveStepId($db, $data['id']);
    if (!$id) {
      sendResponse(['error' => 'Step not found'], 404);
    }
    $title = $data['title'] ?? '';
    $date = !empty($data['date']) ? $data['date'] : null;
    $note = $data['note'] ?? '';
    $percent = (int)($data['percent'] ?? 0);

    $stmt = $db->prepare('UPDATE progress_steps SET title = ?, date = ?, note = ?, percent = ? WHERE id = ?');
    $stmt->bind_param('sssii', $title, $date, $note, $percent, $id);
    $update = $stmt->execute();

    if (!$update) {
      sendResponse(['error' => 'Failed to update step'], 500);
    }

    sendResponse(['success' => true]);
  } catch (Exception $e) {
    sendResponse(['error' => 'Error: ' . $e->getMessage()], 500);
  }
}

// POST /progress-api.php?action=delete — Delete progress step
if ($action === 'delete') {
  try {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['id'])) {
      sendResponse(['error' => 'Step ID is required'], 400);
    }

    $db = Database::getInstance()->getConnection();
    $id = resolveStepId($db, $data['id']);
    if (!$id) {
      sendResponse(['error' => 'Step not found'], 404);
    }

    // Remove media rows first so deletion works even without the FK cascade
    $db->query("DELETE FROM progress_media WHERE step_id = $id");
    $delete = $db->query("DELETE FROM progress_steps WHERE id = $id");

    if (!$delete) {
      sendResponse(['error' => 'Failed to delete step'], 500);
    }

    sendResponse(['success' => true]);
  } catch (Exception $e) {
    sendResponse(['error' => 'Error: ' . $e->getMessage()], 500);
  }
}

// POST /progress-api.php?action=upload-media — Upload image or video
if ($action === 'upload-media') {
  try {
    if (!isset($_FILES['media']) || !isset($_POST['step_id'])) {
      sendResponse(['error' => 'Missing file or step_id'], 400);
    }

    $file = $_FILES['media'];
    $db = Database::getInstance()->getConnection();
    $step_id = resolveStepId($db, $_POST['step_id']);
    if (!$step_id) {
      sendResponse(['error' => 'Step not found'], 404);
    }
    $media_type = $_POST['media_type'] ?? 'image';

    // Validate file
    $allowed_images = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    $allowed_videos = ['mp4', 'webm', 'mov'];
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

    if ($media_type === 'image' && !in_array($ext, $allowed_images)) {
      sendResponse(['error' => 'Invalid image format'], 400);
    }
    if ($media_type === 'video' && !in_array($ext, $allowed_videos)) {
      sendResponse(['error' => 'Invalid video format'], 400);
    }

    // Check media count (max 6 per step)
    $count_result = $db->query("SELECT COUNT(*) as cnt FROM progress_media WHERE step_id = $step_id");
    $count_row = $count_result->fetch_assoc();

    if ($count_row['cnt'] >= 6) {
      sendResponse(['error' => 'Maximum 6 media items per step'], 400);
    }

    // Create uploads directory if needed
    $upload_dir = UPLOAD_DIR . 'progress/';
    if (!is_dir($upload_dir)) {
      mkdir($upload_dir, 0755, true);
    }

    // Generate unique filename
    $filename = time() . '_' . preg_replace('/[^a-z0-9]/i', '_', pathinfo($file['name'], PATHINFO_FILENAME)) . '.' . $ext;
    $upload_path = $upload_dir . $filename;

    if (!move_uploaded_file($file['tmp_name'], $upload_path)) {
      sendResponse(['error' => 'Failed to upload file'], 500);
    }

    // Save to database
    $media_url = UPLOAD_URL . 'progress/' . $filename;
    $insert = $db->query("
      INSERT INTO progress_media (step_id, media_url, media_type)
      VALUES ($step_id, '$media_url', '$media_type')
    ");

    if (!$insert) {
      unlink($upload_path);
      sendResponse(['error' => 'Failed to save media to database'], 500);
    }

    sendResponse([
      'success' => true,
      'media_url' => $media_url,
      'media_type' => $media_type
    ]);
  } catch (Exception $e) {
    sendResponse(['error' => 'Error: ' . $e->getMessage()], 500);
  }
}

// POST /progress-api.php?action=delete-media — Delete media
if ($action === 'delete-media') {
  try {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['media_id'])) {
      sendResponse(['error' => 'Media ID is required'], 400);
    }

    $db = Database::getInstance()->getConnection();
    $media_id = (int)$data['media_id'];

    // Get media URL to delete file
    $result = $db->query("SELECT media_url FROM progress_media WHERE id = $media_id");
    if ($result->num_rows === 0) {
      sendResponse(['error' => 'Media not found'], 404);
    }

    $media = $result->fetch_assoc();
    $media_url = $media['media_url'];

    // Extract filename from URL
    $filename = basename($media_url);
    $file_path = UPLOAD_DIR . 'progress/' . $filename;

    // Delete from database
    $delete = $db->query("DELETE FROM progress_media WHERE id = $media_id");

    if (!$delete) {
      sendResponse(['error' => 'Failed to delete from database'], 500);
    }

    // Delete file if exists
    if (file_exists($file_path)) {
      unlink($file_path);
    }

    sendResponse(['success' => true]);
  } catch (Exception $e) {
    sendResponse(['error' => 'Error: ' . $e->getMessage()], 500);
  }
}

// POST /progress-api.php?action=update-settings — Update progress settings
if ($action === 'update-settings') {
  try {
    $data = json_decode(file_get_contents('php://input'), true);

    $db = Database::getInstance()->getConnection();

    if (isset($data['heading'])) {
      $heading = $db->real_escape_string($data['heading']);
      $db->query("INSERT INTO progress_settings (setting_key, setting_value) VALUES ('heading', '$heading') ON DUPLICATE KEY UPDATE setting_value = '$heading'");
    }

    if (isset($data['intro'])) {
      $intro = $db->real_escape_string($data['intro']);
      $db->query("INSERT INTO progress_settings (setting_key, setting_value) VALUES ('intro', '$intro') ON DUPLICATE KEY UPDATE setting_value = '$intro'");
    }

    sendResponse(['success' => true]);
  } catch (Exception $e) {
    sendResponse(['error' => 'Error: ' . $e->getMessage()], 500);
  }
}

sendResponse(['error' => 'Invalid action'], 400);
?>
