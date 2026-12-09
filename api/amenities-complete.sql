-- Kashedi Masterplan Amenities Data (13 amenities)
-- Insert all amenity labels and coordinates

-- Create amenities table if it doesn't exist
CREATE TABLE IF NOT EXISTS masterplan_amenities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    label VARCHAR(255) NOT NULL,
    cx DECIMAL(10, 2) NOT NULL,
    cy DECIMAL(10, 2) NOT NULL,
    type ENUM('facility', 'entry', 'green', 'other') DEFAULT 'facility',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_type (type)
);

INSERT INTO masterplan_amenities (label, cx, cy, type) VALUES
('Security Cabin', 951, 331, 'facility'),
('Entrance Gate', 913, 360, 'entry'),
('Lawn', 973, 316, 'green'),
('Reception Building', 1119, 670, 'facility'),
('Clubhouse', 1349, 681, 'facility'),
('Swimming Pool', 1451, 703, 'facility'),
('Deck', 1478, 686, 'facility'),
('Foyer', 1401, 747, 'facility'),
('Parking', 1321, 980, 'facility'),
('R.G. Area (5172.49 sq.mt.)', 1408, 950, 'green'),
('R.G. Area (1017 sq.mt.)', 917, 1551, 'green'),
('Lawn Area', 1075, 574, 'green'),
('Lawn Area', 1508, 598, 'green');
