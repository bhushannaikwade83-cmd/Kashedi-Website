# Authentication System - Debugging Guide

## 🔴 Error: 503 Service Unavailable

This means the Next.js proxy reached the production API but got a 503 error.

---

## ✅ Debugging Checklist

### **Step 1: Verify Database Table Exists**

SSH into your server and run:
```bash
mysql -h localhost -u digitrix_KASHEDI -p
# Enter password: KASHEDI@70

# In MySQL:
USE digitrix_KASHEDI;
SHOW TABLES;
DESC admin_users;
SELECT * FROM admin_users LIMIT 5;
```

**Expected Output:**
```
+----+-------------------+-------------------+------+-------+--------+--------+
| id | username          | email             | ...  | ...   | ...    | ...    |
+----+-------------------+-------------------+------+-------+--------+--------+
|  1 | admin@gmail.com   | admin@gmail.com   | ...  |     1 | NULL   | ...    |
+----+-------------------+-------------------+------+-------+--------+--------+
```

If table doesn't exist, run:
```bash
mysql -u digitrix_KASHEDI -p digitrix_KASHEDI < api/admin-auth-setup.sql
```

---

### **Step 2: Verify PHP File is Uploaded**

Check if the file exists:
```bash
ls -la /home/*/public_html/KASHEDI/api/admin-auth-api.php
```

Should show:
```
-rw-r--r-- 1 user group 5234 Dec  9 09:00 admin-auth-api.php
```

If missing, upload it again via FTP or SFTP.

---

### **Step 3: Test PHP Directly**

Create test script `/home/*/public_html/KASHEDI/api/test-auth.php`:

```php
<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "PHP Version: " . phpversion() . "\n";
echo "Current directory: " . __DIR__ . "\n";

// Test database connection
try {
    $mysqli = new mysqli('localhost', 'digitrix_KASHEDI', 'KASHEDI@70', 'digitrix_KASHEDI');
    if ($mysqli->connect_error) {
        echo "DB Error: " . $mysqli->connect_error . "\n";
    } else {
        echo "✓ Database connected\n";
        $result = $mysqli->query("SELECT * FROM admin_users LIMIT 1");
        if ($result) {
            echo "✓ admin_users table exists\n";
            $row = $result->fetch_assoc();
            echo "✓ Found user: " . $row['username'] . "\n";
        } else {
            echo "✗ admin_users table not found: " . $mysqli->error . "\n";
        }
    }
} catch (Exception $e) {
    echo "Exception: " . $e->getMessage() . "\n";
}
?>
```

Then visit: `https://api1.digitrixmedia.com/KASHEDI/api/test-auth.php`

---

### **Step 4: Test Authentication API**

```bash
curl -X POST "https://api1.digitrixmedia.com/KASHEDI/api/admin-auth-api.php?action=login" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin@gmail.com","password":"admin@123"}' \
  -v
```

**Expected Response:**
```json
{
  "success": true,
  "token": "a1b2c3d4e5f6...",
  "username": "admin@gmail.com",
  "email": "admin@gmail.com",
  "message": "Login successful"
}
```

**Common Errors:**

| Response | Meaning | Fix |
|----------|---------|-----|
| `{"error": "Username and password required"}` | Payload not sent | Check JSON format |
| `{"error": "Invalid username or password"}` | Credentials wrong | Verify in database |
| `{"error": "Database connection failed"}` | DB not accessible | Check config.php |
| Empty response | PHP error | Check server error logs |
| 503 Service Unavailable | Server error | Check PHP syntax in file |

---

### **Step 5: Check Server Error Logs**

```bash
# CPanel/Shared hosting:
tail -f /home/*/public_html/KASHEDI/api/error_log

# VPS/Dedicated:
tail -f /var/log/php-fpm/error.log
# or
tail -f /var/log/apache2/error.log
```

Look for:
- Parse errors
- MySQL connection errors
- Undefined variables
- File permission issues

---

### **Step 6: Verify Password Hash**

If login fails even with correct password, password hash might be wrong.

Generate correct hash on server:
```bash
php -r "echo password_hash('admin@123', PASSWORD_BCRYPT) . PHP_EOL;"
```

Output should be like:
```
$2y$10$9h.OD8OQHP1D5h8e5fH5KeL8G8F7Q2R6S1T9U3V4W5X6Y7Z8A9B0
```

Then update database:
```sql
UPDATE admin_users 
SET password_hash = '$2y$10$...' 
WHERE username = 'admin@gmail.com';
```

---

### **Step 7: Verify config.php**

Check if `/api/config.php` exists and has correct credentials:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'digitrix_KASHEDI');
define('DB_PASS', 'KASHEDI@70');
define('DB_NAME', 'digitrix_KASHEDI');
```

---

## 🔧 Quick Fix Checklist

- [ ] Database table `admin_users` exists
- [ ] Row with `admin@gmail.com` exists
- [ ] Password hash is valid (starts with $2y$10$)
- [ ] `admin-auth-api.php` uploaded to `/KASHEDI/api/`
- [ ] `config.php` has correct credentials
- [ ] PHP version is 7.0+ (for password_hash)
- [ ] MySQLi extension enabled
- [ ] File permissions are 644 or 755

---

## 📞 Still Not Working?

1. Run test script and share output
2. Share error log contents
3. Check if cURL works from server: `curl https://google.com`
4. Verify database is accessible from PHP: `mysql -h localhost -u digitrix_KASHEDI -p`

---

## ✅ Once Working

Frontend will:
1. Send credentials to `/api/admin-auth?action=login`
2. Get token back
3. Store in localStorage
4. Redirect to dashboard
5. All admin panels will be accessible
