# ✅ Upload Checklist - API Files

## 📂 Folder Structure

Your uploaded files should look like this on the server:

```
/home/*/public_html/KASHEDI/
└── api/
    ├── config.php              ✅ VERIFY: https://api1.digitrixmedia.com/KASHEDI/api/config.php
    ├── .env                    ✅ Create if missing
    ├── .htaccess              ✅ VERIFY: Hidden file - check with FTP
    ├── database.sql           ✅ Reference only
    ├── setup.php              ✅ Optional
    ├── test-connection.php    ✅ VERIFY: https://api1.digitrixmedia.com/KASHEDI/api/test-connection.php
    ├── test-connection-v2.php ✅ NEW - Use this instead
    ├── README.md              ✅ Reference
    └── villas/
        └── index.php          ⚠️  VERIFY: https://api1.digitrixmedia.com/KASHEDI/api/villas/index.php
```

---

## 🔍 Verification Steps

### 1️⃣ Check config.php
```
https://api1.digitrixmedia.com/KASHEDI/api/config.php
```
✅ Should load (blank page is OK - it's just config)

### 2️⃣ Check test-connection-v2.php
```
https://api1.digitrixmedia.com/KASHEDI/api/test-connection-v2.php
```
✅ Should show connection test results

### 3️⃣ Check villas/index.php
```
https://api1.digitrixmedia.com/KASHEDI/api/villas/index.php
```
✅ Should return JSON data or test response

---

## ⚠️ Troubleshooting

### "404 Not Found" on villas/index.php
**Problem:** File not uploaded or wrong path

**Solution:**
1. Check via FTP that file exists at `/KASHEDI/api/villas/index.php`
2. Upload if missing
3. Try direct URL with `.php` extension
4. If still 404, .htaccess might need adjustment

### .htaccess Not Working
**Problem:** .htaccess file might be hidden

**Solution:**
1. Use FTP with "Show hidden files" enabled
2. Upload `.htaccess` file explicitly
3. Or use this updated version:

```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /KASHEDI/api/

    # Route villas requests
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^villas/(.*)$ villas/index.php?path=$1 [QSA,L]
    RewriteRule ^villas/?$ villas/index.php [QSA,L]
</IfModule>
```

---

## 📋 Files to Upload

Copy these from `/api/` folder to server:

| File | Required | Notes |
|------|----------|-------|
| config.php | ✅ YES | Database connection |
| .env | ⚠️ OPTIONAL | If not present, uses defaults |
| .htaccess | ✅ YES | URL rewriting |
| villas/index.php | ✅ YES | Villa API endpoints |
| test-connection-v2.php | ✅ YES | Connection tester |
| database.sql | ⚠️ OPTIONAL | Reference for tables |
| setup.php | ⚠️ OPTIONAL | Local setup only |

---

## 🛠️ Using FTP

```bash
# From your local machine
cd /path/to/api

# Connect to FTP
ftp ftp.api1.digitrixmedia.com

# Navigate to upload folder
cd public_html/KASHEDI/api

# Upload files
mput config.php
mput .env
mput .htaccess
mkdir villas
cd villas
mput index.php
```

---

## ✅ Quick Fix - Upload These Files NOW

**Minimum files needed:**

1. **config.php** - Database config
2. **villas/index.php** - Villa API
3. **.htaccess** - URL rewriting
4. **.env** (or update config.php with credentials)

**Without these, the API won't work!**

---

## 🧪 After Upload - Test Again

```bash
# Test connection
curl https://api1.digitrixmedia.com/KASHEDI/api/test-connection-v2.php

# Test villas endpoint
curl https://api1.digitrixmedia.com/KASHEDI/api/villas/

# Should return JSON like:
# {"data":[...]}
```

---

## 🚨 If Still Not Working

1. Check hosting error logs: cPanel → Error Logs
2. Verify PHP version (should be 7.4+)
3. Ensure mod_rewrite is enabled
4. Check folder permissions: `chmod 755 api/`
5. Try without .htaccess (direct .php file access)

---

**Once villas/index.php returns JSON, your API is ready!** 🎉
