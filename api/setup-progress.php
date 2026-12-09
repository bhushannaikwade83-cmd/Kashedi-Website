<?php
// Setup script for Progress system - Run once to create database tables
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? 'show';

if ($action === 'install') {
  try {
    $db = Database::getInstance()->getConnection();

    // Read SQL file
    $sql = file_get_contents(__DIR__ . '/progress-setup.sql');

    // Execute SQL statements
    $statements = array_filter(array_map('trim', explode(';', $sql)), function($stmt) {
      return !empty($stmt) && !str_starts_with(trim($stmt), '--');
    });

    foreach ($statements as $statement) {
      if (!empty(trim($statement))) {
        if (!$db->query($statement)) {
          throw new Exception("SQL Error: " . $db->error);
        }
      }
    }

    sendResponse([
      'success' => true,
      'message' => 'Progress system tables created successfully!',
      'tables' => [
        'progress_steps',
        'progress_media',
        'progress_settings'
      ]
    ]);
  } catch (Exception $e) {
    sendResponse(['error' => $e->getMessage()], 500);
  }
}

// Show setup page
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Progress System Setup</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
      background: #0a0a0b;
      color: #f3efe7;
      padding: 60px 20px;
    }
    .container { max-width: 600px; margin: 0 auto; }
    .card {
      background: linear-gradient(160deg, rgba(255,255,255,.045), rgba(255,255,255,.01));
      border: 1px solid rgba(217,189,146,.2);
      border-radius: 16px;
      padding: 40px;
      margin-bottom: 20px;
    }
    h1 { font-size: 32px; margin-bottom: 10px; color: #d9bd92; }
    .description { color: rgba(243,239,231,.7); margin-bottom: 30px; line-height: 1.6; }
    .info-box {
      background: rgba(217,189,146,.1);
      border-left: 3px solid #d9bd92;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 20px;
      font-size: 14px;
    }
    button {
      background: linear-gradient(120deg, #b8905a, #e6cfa8 55%, #b8905a);
      border: none;
      color: #15100a;
      padding: 14px 32px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s;
    }
    button:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(184,144,90,.3); }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    .status {
      margin-top: 20px;
      padding: 15px;
      border-radius: 8px;
      display: none;
    }
    .status.success {
      background: rgba(76, 175, 80, .2);
      border: 1px solid #4caf50;
      color: #81c784;
      display: block;
    }
    .status.error {
      background: rgba(244, 67, 54, .2);
      border: 1px solid #f44336;
      color: #ef5350;
      display: block;
    }
    .status.loading {
      background: rgba(217,189,146,.2);
      border: 1px solid #d9bd92;
      color: #d9bd92;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .spinner {
      width: 20px;
      height: 20px;
      border: 2px solid rgba(217,189,146,.3);
      border-top-color: #d9bd92;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .checklist { margin-top: 20px; }
    .checklist-item { padding: 10px 0; display: flex; gap: 10px; }
    .checklist-item:before { content: '✓'; color: #d9bd92; font-weight: bold; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <h1>⚙️ Progress System Setup</h1>
      <p class="description">
        Initialize the database tables for the Progress system. This creates three tables:
        <strong>progress_steps</strong>, <strong>progress_media</strong>, and <strong>progress_settings</strong>.
      </p>

      <div class="info-box">
        📌 This needs to be run only once. After setup, you can manage progress from the admin panel at <code>/admin/progress</code>
      </div>

      <button id="setupBtn" onclick="runSetup()">Create Database Tables</button>

      <div id="status" class="status"></div>

      <div class="checklist" id="checklist" style="display: none;">
        <h3 style="margin-bottom: 15px;">✅ Setup Complete!</h3>
        <div class="checklist-item">Tables created successfully</div>
        <div class="checklist-item">Progress API ready</div>
        <div class="checklist-item">Admin panel enabled</div>
        <div class="checklist-item">Frontend connected</div>
        <p style="margin-top: 20px; color: rgba(243,239,231,.7); font-size: 14px;">
          Next steps:
          <ol style="margin-left: 20px; margin-top: 10px;">
            <li>Go to <a href="/admin/progress" style="color: #d9bd92; text-decoration: none;">/admin/progress</a> to add progress steps</li>
            <li>Upload images and videos (up to 6 per step)</li>
            <li>Visit <a href="/progress" style="color: #d9bd92; text-decoration: none;">/progress</a> to view the timeline</li>
          </ol>
        </p>
      </div>
    </div>
  </div>

  <script>
    async function runSetup() {
      const btn = document.getElementById('setupBtn');
      const status = document.getElementById('status');
      const checklist = document.getElementById('checklist');

      btn.disabled = true;
      status.className = 'status loading';
      status.innerHTML = '<div class="spinner"></div> Creating tables...';
      checklist.style.display = 'none';

      try {
        const response = await fetch('?action=install');
        const data = await response.json();

        if (data.success) {
          status.className = 'status success';
          status.textContent = '✓ ' + data.message;
          checklist.style.display = 'block';
        } else {
          status.className = 'status error';
          status.textContent = '✗ Error: ' + data.error;
          btn.disabled = false;
        }
      } catch (err) {
        status.className = 'status error';
        status.textContent = '✗ Error: ' + err.message;
        btn.disabled = false;
      }
    }
  </script>
</body>
</html>
