# Progress System Setup

The Progress system now uses a **database** to store construction progress steps with support for up to **6 media items** (images/videos) per step.

## Setup Steps

### 1. Run SQL Setup
Execute the SQL file to create the database tables:

```bash
# Via phpMyAdmin or terminal
mysql -h localhost -u digitrix_KASHEDI -p digitrix_KASHEDI < api/progress-setup.sql
```

Or paste the contents of `api/progress-setup.sql` into phpMyAdmin SQL editor.

This creates:
- `progress_steps` - Main progress milestone data
- `progress_media` - Images and videos for each step
- `progress_settings` - Heading and intro text

### 2. API Endpoints

**Base URL:** `https://api1.digitrixmedia.com/KASHEDI/api/progress-api.php`

#### List all progress steps
```
GET ?action=list
```
Returns array of progress steps with photos and videos.

#### Get settings
```
GET ?action=settings
```
Returns `{ heading, intro }` text.

#### Create new step
```
POST ?action=create
Content-Type: application/json

{
  "title": "Foundation Completed",
  "date": "2026-01-15",
  "note": "Foundation work finished ahead of schedule",
  "percent": 25
}
```
Returns `{ success: true, id, step_id }`.

#### Update step
```
POST ?action=update
Content-Type: application/json

{
  "id": "step-123456789",
  "title": "Updated title",
  "date": "2026-01-15",
  "note": "Updated note",
  "percent": 50
}
```

#### Delete step
```
POST ?action=delete
Content-Type: application/json

{
  "id": "step-123456789"
}
```

#### Upload media (image or video)
```
POST ?action=upload-media
Content-Type: multipart/form-data

- media: File (jpg, png, gif, webp, mp4, webm, mov)
- step_id: "123456789"
- media_type: "image" or "video"
```
Returns `{ success: true, media_url, media_type }`.

**Max 6 media items per step.**

#### Delete media
```
POST ?action=delete-media
Content-Type: application/json

{
  "media_id": "123456789"
}
```

#### Update settings
```
POST ?action=update-settings
Content-Type: application/json

{
  "heading": "New heading",
  "intro": "New intro text"
}
```

### 3. Admin Panel

Access at: `/admin/progress`

Features:
- View all progress steps
- Create/edit/delete steps
- Upload images and videos (max 6 per step)
- Set progress percentage (0-100%)
- Edit page heading and intro text
- Automatic overall progress calculation

### 4. Frontend

Automatically displays progress from database:
- Timeline view with steps
- Overall progress ring chart
- Photo lightbox viewer
- Video links
- Responsive design

---

## Data Structure

### progress_steps
```sql
id               INT (primary key)
step_id          VARCHAR(255) (unique identifier)
title            VARCHAR(255)
date             DATE
note             LONGTEXT
percent          INT (0-100)
is_active        TINYINT (1 = active)
display_order    INT (sort order)
created_at       TIMESTAMP
updated_at       TIMESTAMP
```

### progress_media
```sql
id               INT (primary key)
step_id          INT (foreign key to progress_steps)
media_url        VARCHAR(500)
media_type       ENUM('image', 'video')
alt_text         VARCHAR(255)
display_order    INT
created_at       TIMESTAMP
```

### progress_settings
```sql
id               INT (primary key)
setting_key      VARCHAR(100) (unique)
setting_value    LONGTEXT
created_at       TIMESTAMP
updated_at       TIMESTAMP
```

---

## File Uploads

Uploaded media is stored in:
- **Directory:** `/KASHEDI/uploads/progress/`
- **URL:** `https://api1.digitrixmedia.com/KASHEDI/uploads/progress/{filename}`
- **Max files per step:** 6
- **Supported formats:**
  - Images: jpg, jpeg, png, gif, webp
  - Videos: mp4, webm, mov

---

## Notes

- Progress percent is automatically clamped to 0-100
- Overall progress = average of all step percentages
- Steps display in `display_order` sequence
- Inactive steps (is_active=0) are hidden from frontend
- Timestamps are auto-managed by database
- Max 6 media items enforced at API level
