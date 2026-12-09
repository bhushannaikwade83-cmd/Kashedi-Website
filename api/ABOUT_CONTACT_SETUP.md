# About & Contact Pages - Database Setup

The About and Contact pages now use **database** to store content instead of localStorage, allowing server-side management through the admin panel.

## Setup Steps

### 1. Run SQL Setup
Execute the SQL file to create the database tables:

```bash
# Via phpMyAdmin or terminal
mysql -h localhost -u digitrix_KASHEDI -p digitrix_KASHEDI < api/about-contact-setup.sql
```

Or paste the contents of `api/about-contact-setup.sql` into phpMyAdmin SQL editor.

This creates:
- `about_settings` - Page heading and intro text
- `about_blocks` - Philosophy, Vision sections
- `about_people` - Team members/Directors
- `contact_settings` - Contact information

### 2. API Endpoints

**Base URL:** `https://api1.digitrixmedia.com/KASHEDI/api/about-contact-api.php`

#### About Endpoints

**Get about page content**
```
GET ?action=about-list
```
Returns about settings, blocks, and people.

**Update about settings**
```
POST ?action=about-update-settings
Content-Type: application/json

{
  "heading": "About 3S Landcraft",
  "intro": "Company story..."
}
```

**Add about block**
```
POST ?action=about-add-block
Content-Type: application/json

{
  "kicker": "Philosophy",
  "title": "Development approach",
  "text": "Long description..."
}
```

**Update about block**
```
POST ?action=about-update-block
Content-Type: application/json

{
  "id": "block-id",
  "kicker": "Philosophy",
  "title": "Development approach",
  "text": "Updated text..."
}
```

**Delete about block**
```
POST ?action=about-delete-block
Content-Type: application/json

{
  "id": "block-id"
}
```

**Add team member**
```
POST ?action=about-add-person
Content-Type: application/json

{
  "name": "John Doe",
  "role": "Director",
  "bio": "Biography text...",
  "photo": "https://example.com/photo.jpg"
}
```

**Update team member**
```
POST ?action=about-update-person
Content-Type: application/json

{
  "id": "person-id",
  "name": "John Doe",
  "role": "Director",
  "bio": "Updated bio...",
  "photo": "https://example.com/photo.jpg"
}
```

**Delete team member**
```
POST ?action=about-delete-person
Content-Type: application/json

{
  "id": "person-id"
}
```

#### Contact Endpoints

**Get contact page content**
```
GET ?action=contact-list
```
Returns all contact information.

**Update contact information**
```
POST ?action=contact-update
Content-Type: application/json

{
  "heading": "Enquire",
  "intro": "Share a few details...",
  "phone": "+91 XXXXX XXXXX",
  "whatsapp": "+91 XXXXX XXXXX",
  "email": "info@example.com",
  "address": "Full address...",
  "hours": "Monday - Friday: 9:00 AM - 6:00 PM"
}
```

### 3. Admin Panels

**About Page:** `/admin/about`
- Edit page heading and intro text
- Add/edit/delete philosophy and vision blocks
- Manage team members (directors) with photos
- View overall structure

**Contact Page:** `/admin/contact`
- Edit page heading and intro text
- Manage phone, WhatsApp, email
- Edit address and business hours
- All changes reflected on frontend immediately

### 4. Frontend

The about and contact pages automatically fetch content from the database:
- Displays all about blocks in order
- Shows team member cards with photos
- Contact information displayed with clickable links
- Responsive design maintained

## Data Structure

### about_settings
```
heading          VARCHAR(255)  - Page title
intro            LONGTEXT      - Page introduction
created_at       TIMESTAMP
updated_at       TIMESTAMP
```

### about_blocks
```
id               INT
block_id         VARCHAR(255)  - Unique identifier
kicker          VARCHAR(255)  - Label (Philosophy, Vision, etc)
title            VARCHAR(255)  - Block title
text             LONGTEXT      - Block content
display_order    INT           - Sort order
created_at       TIMESTAMP
updated_at       TIMESTAMP
```

### about_people
```
id               INT
person_id        VARCHAR(255)  - Unique identifier
name            VARCHAR(255)  - Full name
role            VARCHAR(255)  - Job title
bio             LONGTEXT      - Biography
photo           VARCHAR(500)  - Photo URL
display_order    INT           - Sort order
created_at       TIMESTAMP
updated_at       TIMESTAMP
```

### contact_settings
```
id               INT
heading         VARCHAR(255)  - Page title
intro           LONGTEXT      - Page introduction
phone           VARCHAR(20)   - Phone number
whatsapp        VARCHAR(20)   - WhatsApp number
email           VARCHAR(255)  - Email address
address         VARCHAR(500)  - Full address
hours           VARCHAR(255)  - Business hours
created_at       TIMESTAMP
updated_at       TIMESTAMP
```

## Notes

- All content is stored in the database, not localStorage
- Changes made in admin panels appear immediately on frontend
- Blocks and people are displayed in `display_order` sequence
- Photo URLs can point to any external image source
- Contact information is optional (empty fields show as "—" on frontend)
- Timestamps are auto-managed by database
