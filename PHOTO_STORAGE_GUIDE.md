# 📸 Photo Storage & Database Guide

## 🎯 **Photo Flow**

```
1. Admin Panel (Browser)
   ↓ User uploads photo
   ↓ Converted to Base64
   ↓

2. API (villas.php)
   ↓ Receives Base64 data
   ↓ Decodes image
   ↓ Saves to: /KASHEDI/uploads/villas/
   ↓ Gets file path
   ↓

3. Database (villa_photos table)
   ↓ Stores full URL link:
   ✅ https://api1.digitrixmedia.com/KASHEDI/uploads/villas/V001_0_1234567.jpg
   ↓

4. Frontend
   ↓ Loads photos from database URLs
   ✅ Direct image display!
```

---

## 📁 **Folder Structure on Server**

```
/public_html/
└── KASHEDI/
    ├── api/                    (API files)
    │   ├── config.php
    │   ├── villas.php
    │   └── ...
    └── uploads/                ⭐ PHOTOS SAVED HERE
        └── villas/
            ├── V001_0_1234567.jpg
            ├── V001_1_1234567.jpg
            ├── V002_0_1234567.jpg
            └── ...
```

---

## 💾 **Database Storage**

### **villas Table**
```
id      | name           | size    | price      | ... | amenities
--------|----------------|---------|------------|-----|----------
V001    | Himalayan Bliss| 4500 sqf| ₹2.5 Cr   | ...| ["Pool", "Gym"]
V002    | Valley View    | 4200 sqf| ₹2.3 Cr   | ...| ["Spa"]
```

### **villa_photos Table** ⭐
```
id  | villa_id | photo_path                                                    | photo_order
----|----------|---------------------------------------------------------------|-------------
1   | V001     | https://api1.digitrixmedia.com/KASHEDI/uploads/villas/V001_0  | 0
2   | V001     | https://api1.digitrixmedia.com/KASHEDI/uploads/villas/V001_1  | 1
3   | V002     | https://api1.digitrixmedia.com/KASHEDI/uploads/villas/V002_0  | 0
```

**Key Point:** Full URL is stored, not just filename! ✅

---

## 🔧 **Configuration**

Updated `config.php`:
```php
define('UPLOAD_DIR', dirname(__DIR__) . '/uploads/');
// = /public_html/KASHEDI/uploads/

define('UPLOAD_URL', 'https://api1.digitrixmedia.com/KASHEDI/uploads/');
// = Full public URL for database links
```

---

## 📋 **Photo Upload Process**

### **1. Admin Panel (Frontend)**
```javascript
// User selects 6 photos from their computer
// Photos converted to Base64
const base64Data = "data:image/jpeg;base64,/9j/4AAQSkZJRg...";

// Sent to API
fetch('/api/villas/', {
  method: 'POST',
  body: JSON.stringify({
    id: 'V001',
    name: 'Villa Name',
    photos: [base64Data, base64Data, ...] // Up to 6
  })
})
```

### **2. API (villas.php)**
```php
// 1. Receives Base64 photo
$photoData = "data:image/jpeg;base64,/9j/4AAQSkZJRg...";

// 2. Decodes & saves to file
$filename = "V001_0_1234567.jpg";
$filepath = "/public_html/KASHEDI/uploads/villas/V001_0_1234567.jpg";
file_put_contents($filepath, $imageData);

// 3. Creates database link
$photoUrl = "https://api1.digitrixmedia.com/KASHEDI/uploads/villas/V001_0_1234567.jpg";

// 4. Saves to villa_photos table
INSERT INTO villa_photos (villa_id, photo_path)
VALUES ('V001', 'https://api1.digitrixmedia.com/KASHEDI/uploads/villas/V001_0_1234567.jpg');
```

### **3. Database Stores Full URL** ✅
```
photo_path: "https://api1.digitrixmedia.com/KASHEDI/uploads/villas/V001_0_1234567.jpg"
```

### **4. Admin Panel Displays from URL** ✅
```html
<img src="https://api1.digitrixmedia.com/KASHEDI/uploads/villas/V001_0_1234567.jpg" />
```

---

## ✅ **Server Setup Required**

Before uploading, make sure folder exists:

1. **Via FTP:**
   ```
   Create folder: /KASHEDI/uploads/
   Create subfolder: /KASHEDI/uploads/villas/
   Set permissions: chmod 755 uploads/
   ```

2. **Via cPanel File Manager:**
   - Navigate to `/public_html/KASHEDI/`
   - Create `uploads` folder
   - Create `villas` subfolder inside it
   - Permissions: 755

---

## 🧪 **Test Photo Upload**

1. Go to `/admin/villas`
2. Click "Add Villa"
3. Upload 1-6 photos
4. Submit form
5. Check database: `villa_photos` table should have full URL links
6. Photos should appear on villa card in admin panel

---

## 📊 **Data Flow Summary**

```
User Uploads Photo
        ↓
   Base64 String
        ↓
   API Receives
        ↓
   Decode & Save to /uploads/villas/
        ↓
   Get Full URL Link
        ↓
   Save URL to Database
        ↓
   Admin Loads Photos from Database URLs
        ↓
   Display Images! ✅
```

---

## 🔐 **Security Notes**

- Only image files accepted (jpg, png, gif, webp)
- Filenames sanitized automatically
- Stored outside public_html root is safer (but not needed here)
- API validates file types before saving

---

## 📞 **If Photos Don't Save**

1. Check `/KASHEDI/uploads/villas/` folder exists
2. Check folder permissions: `chmod 755`
3. Check server error logs: cPanel → Error Logs
4. Verify disk space available
5. Check database villa_photos table has links

---

**Photos ab bilkul sahi tarike se save honge!** ✨

- ✅ Files: `/KASHEDI/uploads/villas/`
- ✅ Links: Database me
- ✅ URLs: Full public link stored in villa_photos table
