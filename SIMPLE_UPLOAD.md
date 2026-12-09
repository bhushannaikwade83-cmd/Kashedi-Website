# ✅ Simple Upload Guide - NO SUBFOLDERS!

## 📂 Flat Structure - Bas Itna Hi!

```
/KASHEDI/api/
├── config.php              ✅ Upload this
├── .env                    ✅ Upload this (your credentials)
├── .htaccess              ✅ Upload this
├── villas.php             ✅ Upload this (MAIN FILE!)
├── test-connection-v2.php ✅ Upload this
└── database.sql           ✅ Reference only
```

**Bilkul simple!** No subfolders. Sab files directly api/ folder me. 🎯

---

## 📤 Upload These Files NOW

Using FTP to `api1.digitrixmedia.com`:

1. **Connect** → `/public_html/KASHEDI/api/`
2. **Upload** ⬇️:
   - ✅ `config.php`
   - ✅ `.env` (create if missing with your credentials)
   - ✅ `.htaccess` (make sure hidden files are shown!)
   - ✅ `villas.php` (THIS IS THE MAIN API FILE!)
   - ✅ `test-connection-v2.php`

**That's it! No villas/ subfolder needed!** ✅

---

## ✅ Test After Upload

```bash
# Test connection
https://api1.digitrixmedia.com/KASHEDI/api/test-connection-v2.php

# Test API
https://api1.digitrixmedia.com/KASHEDI/api/villas/

# Should return JSON data!
```

---

## 🔧 Database Setup

1. Go to phpMyAdmin in cPanel
2. Select `digitrix_KASHEDI` database
3. SQL tab → Paste contents of `api/database.sql`
4. Execute

---

## 🎉 Done!

Your admin panel is ready to use:
- Go to `/admin/villas`
- Add a villa
- It will save to database automatically! ✨

---

## 📋 Files Reference

| File | What it does |
|------|-------------|
| **config.php** | Connects to database |
| **.env** | Your database credentials |
| **.htaccess** | Routes `/villas/` to `villas.php` |
| **villas.php** | Villa API (GET, POST, PUT, DELETE) |
| **test-connection-v2.php** | Verify everything works |

---

## ⚠️ Troubleshooting

### "404 Not Found" on villas.php
- Check `.htaccess` is uploaded
- Verify `villas.php` exists
- Try: `https://api1.digitrixmedia.com/KASHEDI/api/villas.php`

### ".htaccess not working"
- Make sure hidden files are shown in FTP
- Or upload this directly in FTP client's settings
- Then refresh browser

### "No .env file" error
- Create `.env` file with:
  ```
  DB_HOST=localhost
  DB_USER=digitrix
  DB_PASS=Kashedi@70
  DB_NAME=digitrix_KASHEDI
  DB_PORT=3306
  ```

---

**Upload ab start karo! Just these 5 files, that's all!** 🚀
