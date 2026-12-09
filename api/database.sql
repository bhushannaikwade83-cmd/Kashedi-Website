-- 3S Landcraft Database Schema

CREATE TABLE IF NOT EXISTS villas (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    size VARCHAR(50) NOT NULL,
    price VARCHAR(50) NOT NULL,
    orientation VARCHAR(100),
    status ENUM('available', 'booked', 'reserved') DEFAULT 'available',
    description TEXT,
    amenities JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS villa_photos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    villa_id VARCHAR(50) NOT NULL,
    photo_path VARCHAR(500) NOT NULL,
    photo_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (villa_id) REFERENCES villas(id) ON DELETE CASCADE,
    INDEX idx_villa_id (villa_id)
);

CREATE TABLE IF NOT EXISTS amenities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS gallery_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255),
    image_path VARCHAR(500) NOT NULL,
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Masterplan Plots Table
CREATE TABLE IF NOT EXISTS plots (
    id VARCHAR(50) PRIMARY KEY,
    plot_no INT NOT NULL,
    area_sq_mt DECIMAL(10, 2) NOT NULL,
    cluster ENUM('red', 'orange', 'white') NOT NULL,
    cx DECIMAL(10, 2) NOT NULL,
    cy DECIMAL(10, 2) NOT NULL,
    points JSON NOT NULL,
    status ENUM('available', 'sold', 'reserved') DEFAULT 'available',
    price VARCHAR(50),
    orientation VARCHAR(100),
    description TEXT,
    enquiry_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_cluster (cluster),
    INDEX idx_plot_no (plot_no)
);

-- Masterplan Amenities Table
CREATE TABLE IF NOT EXISTS masterplan_amenities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    label VARCHAR(255) NOT NULL,
    cx DECIMAL(10, 2) NOT NULL,
    cy DECIMAL(10, 2) NOT NULL,
    type ENUM('facility', 'entry', 'green', 'other') DEFAULT 'facility',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_type (type)
);
