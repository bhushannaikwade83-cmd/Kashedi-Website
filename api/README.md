# 3S Landcraft API Documentation

## Setup Instructions

### 1. Configure Database Connection

Copy `.env.example` to `.env` and update with your database credentials:

```bash
cp api/.env.example api/.env
```

Edit `api/.env`:
```env
DB_HOST=localhost
DB_USER=your_mysql_user
DB_PASS=your_mysql_password
DB_NAME=3s_landcraft
DB_PORT=3306
```

### 2. Create Database and Tables

Run the setup script:

```bash
php api/setup.php
```

This will:
- Create the database (if it doesn't exist)
- Create all required tables
- Optionally insert sample data

### 3. Configure PHP Server

If using PHP's built-in server:

```bash
php -S localhost:8000
```

### 4. Test the API

```bash
# Get all villas
curl http://localhost:8000/api/villas/

# Get specific villa
curl http://localhost:8000/api/villas/V001

# Create villa (POST)
curl -X POST http://localhost:8000/api/villas/ \
  -H "Content-Type: application/json" \
  -d '{"id":"V004","name":"Test Villa","size":"5000 sqft","price":"₹3 Cr"}'
```

## API Endpoints

### Villas Management

#### GET /api/villas/
Get all villas

**Response:**
```json
{
  "data": [
    {
      "id": "V001",
      "name": "Himalayan Bliss",
      "size": "4,500 sqft",
      "price": "₹2.5 Cr",
      "orientation": "East-facing",
      "status": "available",
      "description": "Premium villa...",
      "amenities": ["Pool", "Gym", "Garden"],
      "photos": ["/uploads/villas/V001_0_123456.jpg"],
      "created_at": "2024-01-15 10:30:00",
      "updated_at": "2024-01-15 10:30:00"
    }
  ]
}
```

#### GET /api/villas/:id
Get specific villa by ID

**Response:**
```json
{
  "data": {
    "id": "V001",
    "name": "Himalayan Bliss",
    ...
  }
}
```

#### POST /api/villas/
Create new villa

**Request Body:**
```json
{
  "id": "V004",
  "name": "New Villa",
  "size": "5000 sqft",
  "price": "₹3 Cr",
  "orientation": "South-facing",
  "status": "available",
  "description": "Description here",
  "amenities": ["Pool", "Gym"],
  "photos": ["data:image/png;base64,..."]
}
```

**Response:**
```json
{
  "success": true,
  "id": "V004"
}
```

#### PUT /api/villas/:id
Update existing villa

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Name",
  "status": "booked",
  "photos": ["data:image/png;base64,..."],
  ...
}
```

**Response:**
```json
{
  "success": true
}
```

#### DELETE /api/villas/:id
Delete villa and all associated photos

**Response:**
```json
{
  "success": true
}
```

## Photo Management

### How Photos are Stored

1. **Client-side**: Photos are uploaded as base64 data URLs from the browser
2. **Server-side**: Base64 images are decoded and saved to `/public/uploads/villas/`
3. **Database**: Photo paths are stored in the `villa_photos` table

### Photo Upload Limits

- Maximum 6 photos per villa
- Supported formats: JPEG, PNG, GIF, WebP
- Photos are stored with naming: `{VILLA_ID}_{INDEX}_{TIMESTAMP}.{EXT}`

## Database Schema

### villas Table
```sql
- id (VARCHAR 50) - Primary Key
- name (VARCHAR 255) - Villa name
- size (VARCHAR 50) - Size in sqft
- price (VARCHAR 50) - Price
- orientation (VARCHAR 100) - Facing direction
- status (ENUM) - available, booked, reserved
- description (TEXT) - Villa description
- amenities (JSON) - Array of amenity names
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### villa_photos Table
```sql
- id (INT) - Auto-increment primary key
- villa_id (VARCHAR 50) - Foreign key to villas
- photo_path (VARCHAR 500) - Path to uploaded image
- photo_order (INT) - Display order (0-5)
- created_at (TIMESTAMP)
```

## Security Considerations

1. **Input Validation**: All inputs are validated before processing
2. **SQL Injection Prevention**: Using prepared statements
3. **File Upload Security**: Only image files are accepted; filenames are sanitized
4. **CORS**: Currently allows all origins - configure for production
5. **Authentication**: Add token validation in production

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message here"
}
```

Common error codes:
- 400: Bad Request (missing or invalid data)
- 404: Not Found (villa doesn't exist)
- 500: Server Error (database error)

## Production Deployment

1. **Update CORS headers** in `config.php` to restrict origins
2. **Add authentication** check in each endpoint
3. **Enable HTTPS** for all API calls
4. **Set proper file permissions** on upload directory
5. **Configure database user** with limited privileges
6. **Add rate limiting** for API endpoints
7. **Set up automatic backups** of database

## Troubleshooting

### "Database connection failed"
- Check database credentials in `.env`
- Ensure MySQL server is running
- Verify user has appropriate privileges

### "uploads directory not writable"
```bash
mkdir -p public/uploads/villas
chmod 755 public/uploads
chmod 755 public/uploads/villas
```

### "Module mod_rewrite not enabled"
If using Apache, enable mod_rewrite:
```bash
a2enmod rewrite
systemctl restart apache2
```

## Support Files

- `database.sql` - Database schema
- `config.php` - Database configuration and connection
- `villas/index.php` - Villas API endpoints
- `setup.php` - Database initialization script
