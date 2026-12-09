# Look Around Admin Panel Setup Guide

This guide explains how to set up and use the Look Around locations management system with PHP backend and MySQL database.

## 📋 Prerequisites

- MySQL database (already configured in `/api/config.php`)
- PHP 7.4+ with MySQLi extension
- Database credentials: See `/api/config.php`

## 🗄️ Database Setup

### 1. Create Database Tables

Run the SQL setup script to create the required tables:

```bash
# Option 1: Using MySQL command line
mysql -u digitrix_KASHEDI -p digitrix_KASHEDI < /api/look-around-setup.sql

# Option 2: Using phpMyAdmin
# - Open phpMyAdmin
# - Select database "digitrix_KASHEDI"
# - Click "Import" tab
# - Choose file: /api/look-around-setup.sql
# - Click "Go"
```

### 2. Verify Tables

```sql
SHOW TABLES LIKE 'look_around%';
```

You should see:
- `look_around_locations` - Stores location metadata
- `look_around_location_images` - Stores images for each location

## 🌐 API Endpoints

The PHP API is located at: `/api/look-around-api.php`

### Available Actions:

#### **GET List All Locations**
```
GET /api/look-around-api.php?action=list
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "slug": "pratapgad-fort",
      "name": "Pratapgad Fort",
      "kicker": "Sahyadri Range",
      "tagline": "A 17th-century hill fort...",
      "description": "Built in 1656...",
      "still_image": "/img/pratapgad-fort.jpg",
      "chapters": 3,
      "is_active": 1,
      "created_at": "2026-12-09 10:00:00",
      "updated_at": "2026-12-09 10:00:00"
    }
  ]
}
```

#### **POST Create Location**
```
POST /api/look-around-api.php?action=create
Content-Type: application/json

{
  "slug": "new-location",
  "name": "New Location Name",
  "kicker": "Location Region",
  "tagline": "Short description",
  "description": "Long description...",
  "still_image": "/img/location.jpg",
  "chapters": 3
}
```

#### **POST Update Location**
```
POST /api/look-around-api.php?action=update
Content-Type: application/json

{
  "id": 1,
  "name": "Updated Name",
  "kicker": "Updated Kicker",
  "tagline": "Updated tagline",
  "description": "Updated description",
  "still_image": "/img/new-image.jpg",
  "chapters": 4
}
```

#### **POST Delete Location** (Soft Delete)
```
POST /api/look-around-api.php?action=delete
Content-Type: application/json

{
  "id": 1
}
```

#### **POST Upload Image**
```
POST /api/look-around-api.php?action=upload-image
Content-Type: multipart/form-data

Form Fields:
- location_id: (integer)
- image: (file)
- display_order: (optional, integer)
```

## 🎛️ Admin Panel

### Access Admin Panel

Navigate to: `http://localhost:3000/admin/look-around`

**Note:** You must be logged into the admin panel first.

### Features

1. **View All Locations**
   - See all active locations in a table
   - View name, slug, kicker, and chapter count

2. **Create New Location**
   - Fill in the form with location details
   - Name and Slug are required fields
   - Click "Create Location"

3. **Edit Location**
   - Click the edit icon next to a location
   - Update any field (slug cannot be changed)
   - Click "Update Location"
   - Or click "Cancel" to discard changes

4. **Delete Location**
   - Click the trash icon next to a location
   - Confirm the deletion
   - Location is marked as inactive (soft delete)

## 🖼️ Image Management

### Upload Location Image

1. Go to Admin Panel → Look Around Locations
2. Find the location you want to add images to
3. Use the image upload section
4. Select image file
5. Set display order (optional)
6. Click "Upload"

### Image Storage

- Images are stored in: `/uploads/look-around/`
- Images are accessible at: `https://api1.digitrixmedia.com/KASHEDI/uploads/look-around/`

## 🔄 Frontend Integration

The frontend automatically fetches locations from the database:

### How It Works

1. **Build Time**: Next.js fetches locations from the PHP API during build
2. **Caching**: Results are cached for 1 hour
3. **Fallback**: If API fails, falls back to static data in `/src/data/lookAround.ts`

### File: `/src/app/look-around/page.tsx`

```typescript
// Fetches from database, fallback to static
const locations: LookAroundCard[] = await fetchDatabaseLocations();
```

### Revalidate Cache

To immediately see changes in the frontend:

1. Redeploy Next.js application
2. Or manually clear Next.js cache and rebuild

## 📝 Database Schema

### look_around_locations Table

```sql
CREATE TABLE look_around_locations (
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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### look_around_location_images Table

```sql
CREATE TABLE look_around_location_images (
  id INT PRIMARY KEY AUTO_INCREMENT,
  location_id INT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  alt_text VARCHAR(255),
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (location_id) REFERENCES look_around_locations(id) ON DELETE CASCADE
);
```

## 🔗 Configuration

### Database Credentials

Located in `/api/config.php`:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'digitrix_KASHEDI');
define('DB_PASS', 'KASHEDI@70');
define('DB_NAME', 'digitrix_KASHEDI');
define('DB_PORT', 3306);
```

### Upload Directory

```php
define('UPLOAD_DIR', '/uploads/look-around/');
define('UPLOAD_URL', 'https://api1.digitrixmedia.com/KASHEDI/uploads/look-around/');
```

## ⚠️ Important Notes

1. **Soft Deletes**: Locations are marked as inactive, not permanently deleted
2. **Slug**: The slug is unique and cannot be changed after creation
3. **Image URLs**: Can be local paths (`/img/...`) or remote URLs
4. **Chapters**: Number of video chapters in the location
5. **Cache**: Frontend caches results for 1 hour (ISR)

## 🧪 Testing the API

### Using cURL

```bash
# List all locations
curl "https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php?action=list"

# Create location
curl -X POST "https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php?action=create" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "test-location",
    "name": "Test Location",
    "kicker": "Test Region",
    "tagline": "Test tagline",
    "description": "Test description",
    "still_image": "/img/test.jpg",
    "chapters": 3
  }'
```

## 📞 Troubleshooting

### Database Connection Error
- Check credentials in `/api/config.php`
- Verify MySQL server is running
- Check database name and user permissions

### API Returns Empty
- Verify tables exist: `SHOW TABLES LIKE 'look_around%';`
- Check if locations are marked as active (`is_active = 1`)

### Admin Panel Shows Nothing
- Clear Next.js cache: `.next` folder
- Rebuild the application
- Check browser console for errors

### Images Not Uploading
- Verify `/uploads/` directory exists and is writable
- Check file permissions: `chmod 755 uploads/`
- Check file size limits in php.ini

## 🚀 Next Steps

1. ✅ Create database tables
2. ✅ Add locations via admin panel
3. ✅ Upload images for locations
4. ✅ Verify frontend displays data
5. ✅ Monitor API performance
6. ✅ Set up regular backups

## 📚 Related Files

- Admin Page: `/src/app/admin/look-around/page.tsx`
- API: `/api/look-around-api.php`
- Frontend: `/src/app/look-around/page.tsx`
- Static Data (Fallback): `/src/data/lookAround.ts`
- Database Setup: `/api/look-around-setup.sql`
