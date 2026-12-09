-- Create Look Around Locations Table
CREATE TABLE IF NOT EXISTS look_around_locations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  slug VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  kicker VARCHAR(255),
  tagline TEXT,
  description LONGTEXT,
  still_image VARCHAR(500),
  chapters INT DEFAULT 3,
  is_active TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_slug (slug),
  INDEX idx_active (is_active)
);

-- Insert default Pratapgad Fort location
INSERT IGNORE INTO look_around_locations (slug, name, kicker, tagline, description, still_image, chapters, is_active) VALUES
('pratapgad-fort', 'Pratapgad Fort', 'Sahyadri Range', 'A 17th-century hill fort above the Koyna valley.', 'Built in 1656 on the orders of Chhattrapati Shivaji Maharaj, Pratapgad overlooks the Sahyadri range near Mahabaleshwar.', '/img/pratapgad-fort.jpg', 3, 1);

-- Create Look Around Location Images Table
CREATE TABLE IF NOT EXISTS look_around_location_images (
  id INT PRIMARY KEY AUTO_INCREMENT,
  location_id INT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  alt_text VARCHAR(255),
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (location_id) REFERENCES look_around_locations(id) ON DELETE CASCADE,
  INDEX idx_location (location_id),
  INDEX idx_order (display_order)
);
