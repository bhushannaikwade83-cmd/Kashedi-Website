# Admin Panel Authentication - Database Setup

The admin panel now uses **database-backed authentication** with username/password verification and secure token generation.

## Setup Steps

### 1. Create Database Table

Execute the SQL file to create the admin_users table:

```bash
mysql -h localhost -u digitrix_KASHEDI -p digitrix_KASHEDI < api/admin-auth-setup.sql
```

Or paste the contents into phpMyAdmin.

This creates:
- `admin_users` - Admin user accounts with password hashes

### 2. Deploy PHP API

Upload to production server:
- `api/admin-auth-api.php`

Upload to: `https://api1.digitrixmedia.com/KASHEDI/api/`

### 3. Test Login

**Default Credentials:**
- **Username:** `admin@gmail.com`
- **Password:** `admin@123`

Navigate to `/admin` and login with these credentials.

---

## API Endpoints

**Base URL:** `https://api1.digitrixmedia.com/KASHEDI/api/admin-auth-api.php`

### Login
```
POST ?action=login
Content-Type: application/json

{
  "username": "admin@gmail.com",
  "password": "admin@123"
}
```

Returns:
```json
{
  "success": true,
  "token": "hex_encoded_token",
  "username": "admin@gmail.com",
  "email": "admin@gmail.com",
  "message": "Login successful"
}
```

### Verify Token
```
POST ?action=verify
Content-Type: application/json

{
  "token": "hex_encoded_token"
}
```

### Change Password
```
POST ?action=change-password
Content-Type: application/json

{
  "username": "admin@gmail.com",
  "currentPassword": "admin@123",
  "newPassword": "new_secure_password"
}
```

### Logout
```
POST ?action=logout
```

---

## Database Structure

### admin_users

```sql
id                INT             - Primary key
username          VARCHAR(100)    - Unique username/email
email            VARCHAR(255)    - Email address
password_hash    VARCHAR(255)    - Bcrypt password hash
is_active        TINYINT(1)      - Account status (1=active, 0=disabled)
last_login       TIMESTAMP       - Last login timestamp
created_at       TIMESTAMP       - Account creation time
updated_at       TIMESTAMP       - Last update time
```

---

## Security Features

✅ **Bcrypt Password Hashing** - Industry standard password hashing
✅ **Secure Token Generation** - Cryptographically secure tokens
✅ **Account Status** - Ability to disable accounts without deletion
✅ **Login Tracking** - Records last login time
✅ **Password Change** - Secure password update endpoint

---

## Managing Admin Users

### Add New Admin User

```php
<?php
// Generate password hash
$password_hash = password_hash('new_password_here', PASSWORD_BCRYPT);

// Insert into database
$username = 'newadmin@gmail.com';
$email = 'newadmin@gmail.com';

// SQL: INSERT INTO admin_users (username, email, password_hash, is_active)
//      VALUES ('$username', '$email', '$password_hash', 1)
?>
```

### Reset Password

```php
<?php
// Update password in database
$new_hash = password_hash('new_password', PASSWORD_BCRYPT);

// SQL: UPDATE admin_users SET password_hash = '$new_hash'
//      WHERE username = 'admin@gmail.com'
?>
```

### Disable Account

```sql
UPDATE admin_users SET is_active = 0 WHERE username = 'admin@gmail.com';
```

### Enable Account

```sql
UPDATE admin_users SET is_active = 1 WHERE username = 'admin@gmail.com';
```

---

## Frontend Integration

The login page at `/admin/login` now:
- ✅ Sends username/password to database API
- ✅ Receives secure token from API
- ✅ Stores token in localStorage
- ✅ Verifies login before redirecting to dashboard

**Updated Files:**
- `src/app/admin/login/page.tsx` - Login form with database auth
- `src/app/api/admin-auth/route.ts` - Next.js API proxy

---

## Default Credentials

**Initial Setup:**
- Username: `admin@gmail.com`
- Password: `admin@123`

**⚠️ Important:** Change this password immediately after first login!

---

## Password Requirements

- Minimum 8 characters
- Use strong, unique passwords
- Avoid common passwords
- Change regularly

---

## Troubleshooting

**"Invalid username or password"**
- Check username spelling (case-sensitive)
- Verify password is correct
- Confirm account is active (is_active = 1)

**"Database connection failed"**
- Ensure admin_users table exists
- Check database credentials in config.php
- Verify PHP API is deployed to production

**Token validation failed**
- Clear browser localStorage
- Try logging in again
- Check if account is disabled

---

## Next Steps

1. ✅ Create admin_users table in database
2. ✅ Deploy admin-auth-api.php to server
3. ✅ Test login with default credentials
4. ⏭️ Change default password
5. ⏭️ Add more admin users as needed
