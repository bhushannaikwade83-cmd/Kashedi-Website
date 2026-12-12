-- About & Contact System Tables

-- About page settings
CREATE TABLE IF NOT EXISTS about_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  heading VARCHAR(255) NOT NULL DEFAULT 'About 3S Landcraft',
  intro LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- About blocks (philosophy, vision, etc)
CREATE TABLE IF NOT EXISTS about_blocks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  block_id VARCHAR(255) UNIQUE NOT NULL,
  kicker VARCHAR(255),
  title VARCHAR(255) NOT NULL,
  text LONGTEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_order (display_order)
);

-- About team members/people
CREATE TABLE IF NOT EXISTS about_people (
  id INT AUTO_INCREMENT PRIMARY KEY,
  person_id VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(255),
  bio LONGTEXT,
  photo VARCHAR(500), -- holds a URL; for existing DBs run: ALTER TABLE about_people MODIFY photo TEXT;
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_order (display_order)
);

-- Contact page settings
CREATE TABLE IF NOT EXISTS contact_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  heading VARCHAR(255) NOT NULL DEFAULT 'Enquire',
  intro LONGTEXT,
  phone VARCHAR(20),
  whatsapp VARCHAR(20),
  email VARCHAR(255),
  address VARCHAR(500),
  map_link VARCHAR(500) DEFAULT '',
  hours VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default data for About
INSERT INTO about_settings (heading, intro) VALUES (
  'About 3S Landcraft',
  'Company story, philosophy and leadership details will be published here as they are confirmed by the project team.'
) ON DUPLICATE KEY UPDATE heading=VALUES(heading);

-- Insert default blocks
INSERT INTO about_blocks (block_id, kicker, title, text, display_order) VALUES
('dev-approach', 'Philosophy', 'Development approach', 'To be supplied by 3S Landcraft: the company''s approach to development, quality and its commitment to the Kashedi site.', 1),
('kashedi-vision', 'Vision', 'Why Kashedi', 'To be supplied by 3S Landcraft: the vision for the site and what it means for the surrounding landscape and community.', 2)
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- Insert default contact settings
INSERT INTO contact_settings (heading, intro) VALUES (
  'Enquire',
  'Share a few details and the 3S Landcraft team will follow up.'
) ON DUPLICATE KEY UPDATE heading=VALUES(heading);
