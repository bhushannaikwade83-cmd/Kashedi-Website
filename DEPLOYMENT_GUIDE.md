# 🚀 Deployment Guide - 3S Landcraft

## Remote API Setup

Your API will be hosted at: `https://api1.digitrixmedia.com/KASHEDI/api`

---

## 📤 Step 1: Upload API Files to Server

Using FTP or File Manager, upload these files to: `/home/*/public_html/KASHEDI/api/`

```
api/
├── config.php              (Database connection)
├── .env                    (Your database credentials - UPDATE BEFORE UPLOAD!)
├── .htaccess               (URL rewriting)
├── database.sql            (SQL schema reference)
├── setup.php               (Database setup helper)
├── test-connection.php     (Connection tester)
├── README.md               (Documentation)
└── villas/
    └── index.php           (Villa API endpoints)
```

---

## 🔐 Step 2: Update `.env` File

**IMPORTANT:** Before uploading, make sure `api/.env` contains your credentials:

```env
DB_HOST=localhost
DB_USER=digitrix
DB_PASS=Kashedi@70
DB_NAME=digitrix_KASHEDI
DB_PORT=3306
```

---

## 🛢️ Step 3: Create Database Tables

Once files are uploaded, execute the SQL to create tables.

### Option A: Using phpMyAdmin (Easiest)
1. Log in to your hosting cPanel
2. Open **phpMyAdmin**
3. Select database **digitrix_KASHEDI**
4. Click **SQL** tab
5. Copy-paste contents of `api/database.sql` and **Execute**

### Option B: Using test-connection.php
1. Visit: `https://api1.digitrixmedia.com/KASHEDI/api/test-connection.php`
2. If tables exist → ✅ Success
3. If not → Run SQL from phpMyAdmin

---

## ✅ Step 4: Verify API is Working

Test each endpoint:

```bash
# Get all villas
curl https://api1.digitrixmedia.com/KASHEDI/api/villas/

# Should return JSON like:
# {"data":[{"id":"V001","name":"Himalayan Bliss",...}]}
```

---

## 🔗 Step 5: Admin Panel Configuration

Your admin panel is already configured to use:
```
API_BASE = "https://api1.digitrixmedia.com/KASHEDI/api"
```

**No changes needed!** Just start using `/admin/villas`

---

## 📋 Checklist

- [ ] Upload all API files to `/KASHEDI/api/`
- [ ] Update `.env` with database credentials
- [ ] Execute `database.sql` in phpMyAdmin
- [ ] Test connection: Visit `test-connection.php`
- [ ] Test API: `curl` villas endpoint
- [ ] Go to `/admin/villas` and add a villa
- [ ] Verify villa appears in database

---

## 🔧 Troubleshooting

### "Connection refused" or "Cannot connect to API"
- Check `.env` file has correct credentials
- Verify database user has proper permissions
- Contact hosting support

### "CORS error" in browser console
- This is expected initially
- Add this to `api/config.php` after line 11:
```php
// For production, restrict to your domain:
header('Access-Control-Allow-Origin: https://your-domain.com');
```

### "File not found" or "404"
- Verify files are in correct location: `/KASHEDI/api/`
- Check `.htaccess` is uploaded
- Ensure Apache has `mod_rewrite` enabled

### "Photos not uploading"
- Check `/public/uploads/` directory exists
- Set permissions: `chmod 755 public/uploads/`
- Verify disk space available

---

## 📱 After Deployment

Your admin panel will now:
1. Load villas from remote database
2. Save new villas to remote database
3. Upload photos to remote server
4. Update/delete villas persistently

---

## 🔐 Security Notes for Production

1. **Hide .env file** - Add to `.htaccess`:
```apache
<Files .env>
    Order allow,deny
    Deny from all
</Files>
```

2. **Enable HTTPS only** - Redirect HTTP to HTTPS

3. **Add authentication** - Require admin token in API (optional)

4. **Restrict CORS** - Only allow your domain

5. **Set proper file permissions**:
```bash
chmod 644 config.php
chmod 755 villas/
chmod 600 .env
```

---

## 📞 Support

If you encounter issues:
1. Check `test-connection.php` output
2. Review hosting error logs (cPanel → Error Logs)
3. Verify database user permissions
4. Contact Digitrix Media support

---

**You're all set! Your 3S Landcraft admin panel is now connected to your production database.** 🎉
