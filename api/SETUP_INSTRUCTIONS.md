# Database Setup Instructions

## Option 1: Execute SQL via phpMyAdmin (Easiest)

1. Go to your hosting control panel (cPanel, Plesk, etc.)
2. Open **phpMyAdmin**
3. Select your database: **digitrix_KASHEDI**
4. Click the **SQL** tab
5. Copy-paste the entire contents of `database.sql` file below and execute

---

## Option 2: Execute via MySQL Command Line

If you have MySQL client installed:

```bash
mysql -h localhost -u digitrix -p digitrix_KASHEDI < api/database.sql
# When prompted, enter password: Kashedi@70
```

---

## Option 3: Use Your Hosting Provider's Database Tools

Upload `api/database.sql` to your hosting and use their SQL execution tool.

---

## SQL Schema to Execute

Copy everything below and run in phpMyAdmin:

```sql
-- Create villas table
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

-- Create villa_photos table for storing multiple photos per villa
CREATE TABLE IF NOT EXISTS villa_photos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    villa_id VARCHAR(50) NOT NULL,
    photo_path VARCHAR(500) NOT NULL,
    photo_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (villa_id) REFERENCES villas(id) ON DELETE CASCADE,
    INDEX idx_villa_id (villa_id)
);

-- Create amenities table
CREATE TABLE IF NOT EXISTS amenities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create gallery_images table
CREATE TABLE IF NOT EXISTS gallery_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255),
    image_path VARCHAR(500) NOT NULL,
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: Insert sample villas
INSERT INTO villas (id, name, size, price, orientation, status, description, amenities) VALUES
('V001', 'Himalayan Bliss', '4,500 sqft', '₹2.5 Cr', 'East-facing', 'available', 'Premium villa with mountain view', '["Pool", "Gym", "Garden"]'),
('V002', 'Valley View', '4,200 sqft', '₹2.3 Cr', 'West-facing', 'booked', 'Luxury villa overlooking the valley', '["Spa", "Terrace", "Smart Home"]'),
('V003', 'Sunset Peak', '4,800 sqft', '₹2.8 Cr', 'North-facing', 'available', 'Exclusive corner plot villa', '["Library", "Wine Cellar", "Home Theater"]');
```

---

## After Creating Tables

1. The `.env` file is already configured with your credentials
2. Upload the `api/` folder to your hosting server
3. The admin panel will automatically connect and use the database

---

## Testing the Connection

Once tables are created, test with:

```bash
curl https://your-domain.com/api/villas/
```

Should return JSON with your villa data.

---

## Troubleshooting

### "Table already exists" error
- This is fine! It just means the tables are already created
- Skip the CREATE TABLE part and proceed

### "Access denied for user"
- Verify credentials in `api/.env`
- Check that user has proper permissions
- Contact your hosting provider

### "CORS error" in browser
- This is expected - CORS headers need to be configured for production
- API works fine for server-to-server calls

---

## Next Steps

After creating the tables:
1. Restart your app: `npm run dev`
2. Go to `/admin/villas`
3. Add a villa - it will now save to your database!
