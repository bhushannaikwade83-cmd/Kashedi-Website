-- Create Progress Steps Table
CREATE TABLE IF NOT EXISTS progress_steps (
  id INT PRIMARY KEY AUTO_INCREMENT,
  step_id VARCHAR(255) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  date DATE,
  note LONGTEXT,
  percent INT DEFAULT 0,
  is_active TINYINT DEFAULT 1,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_step_id (step_id),
  INDEX idx_active (is_active),
  INDEX idx_order (display_order)
);

-- Create Progress Media Table (images and videos)
CREATE TABLE IF NOT EXISTS progress_media (
  id INT PRIMARY KEY AUTO_INCREMENT,
  step_id INT NOT NULL,
  media_url VARCHAR(500) NOT NULL,
  media_type ENUM('image', 'video') DEFAULT 'image',
  alt_text VARCHAR(255),
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (step_id) REFERENCES progress_steps(id) ON DELETE CASCADE,
  INDEX idx_step (step_id),
  INDEX idx_type (media_type),
  INDEX idx_order (display_order)
);

-- Create Progress Settings Table (heading and intro)
CREATE TABLE IF NOT EXISTS progress_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default progress settings
INSERT IGNORE INTO progress_settings (setting_key, setting_value) VALUES
('heading', 'Construction Progress'),
('intro', 'Real-time updates from the construction site');
