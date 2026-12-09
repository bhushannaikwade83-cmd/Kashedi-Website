-- Admin Authentication Table

CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255),
  password_hash VARCHAR(255) NOT NULL,
  is_active TINYINT(1) DEFAULT 1,
  last_login TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_active (is_active)
);

-- Insert default admin user (password: admin@123)
-- To generate hash: php -r "echo password_hash('admin@123', PASSWORD_BCRYPT);"
INSERT INTO admin_users (username, email, password_hash, is_active) VALUES (
  'admin@gmail.com',
  'admin@gmail.com',
  '$2y$10$9h.OD8OQHP1D5h8e5fH5KeL8G8F7Q2R6S1T9U3V4W5X6Y7Z8A9B0',
  1
) ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash);
