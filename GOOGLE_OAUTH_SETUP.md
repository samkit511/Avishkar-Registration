# Google OAuth Setup Instructions

## Overview
The login system now uses Google OAuth with email whitelisting. Only authorized admin accounts can access the Data dashboard.

## Current Status
✅ Signup link removed from login page
✅ Google OAuth integration completed
✅ Email whitelist implemented
✅ Data page protected with admin-only access
✅ Persistent login sessions

---

This guide will help you set up Google OAuth authentication to protect the Data dashboard with admin-only access.

## 🔧 Setup Steps

### 1. Google Cloud Console Setup

1. **Go to Google Cloud Console**
   - Visit [https://console.cloud.google.com/](https://console.cloud.google.com/)
   - Sign in with your Google account

2. **Create or Select a Project**
   - Create a new project or select an existing one
   - Project name suggestion: "AVISHKAR Registration System"

3. **Enable Required APIs**
   - Go to "APIs & Services" > "Library"
   - Search for and enable: "Google Identity API" or "Google+ API"

4. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client ID"
   - Choose "Web application" as the application type
   - Set the name: "AVISHKAR Web Client"

5. **Configure Authorized Origins**
   - **For Development**: `http://localhost:3000`
   - **For Production**: `https://yourdomain.com` (replace with your actual domain)

6. **Copy Client ID**
   - After creation, copy the Client ID (looks like: `123456789-abc123.apps.googleusercontent.com`)

### 2. Environment Configuration

1. **Create .env file**
   ```bash
   cp .env.example .env
   ```

2. **Add your Google Client ID**
   ```env
   REACT_APP_GOOGLE_CLIENT_ID="your-actual-client-id-here"
   ```

### 3. Configure Admin Emails

Update the admin email list in the GoogleLogin component:

**File: `src/components/auth/GoogleLogin.tsx`**
```typescript
const ADMIN_EMAILS = [
  'admin@gdgoenka.ac.in',
  'avishkar@gdgoenka.ac.in',
  'your-admin-email@domain.com', // Add your email here
  // Add more admin emails as needed
];
```

## 🔒 How It Works

### For Admin Users:
1. Visit `/data` page
2. Google OAuth login screen appears
3. Sign in with Google account
4. If email is in admin list → Access granted
5. If email is not in admin list → Access denied

### For Regular Users:
1. Visit `/data` page
2. See "Access Denied" message
3. Cannot access the data dashboard

## 🧪 Testing

### Test Admin Access:
1. Add your email to `ADMIN_EMAILS` list
2. Visit `http://localhost:3000/data`
3. Sign in with your Google account
4. Should see Data dashboard with admin header

### Test Non-Admin Access:
1. Use email not in `ADMIN_EMAILS` list
2. Visit `http://localhost:3000/data`
3. Should see "Access denied" message

## 🚀 Features

✅ **Google OAuth Integration** - Secure login with Google accounts
✅ **Admin Email Whitelist** - Only specified emails can access
✅ **Session Persistence** - Stays logged in across browser sessions
✅ **Token Validation** - Checks for expired tokens
✅ **Clean Admin UI** - Shows admin status and logout option
✅ **Fallback Protection** - Works alongside existing auth system

## 🛡️ Security Features

- **Email-based Access Control**: Only whitelisted emails can access
- **JWT Token Validation**: Verifies Google-issued tokens
- **Session Management**: Automatic logout on token expiry
- **Admin-only Routes**: Data dashboard protected by default

## 📝 Admin Email Management

To add/remove admin users, edit the `ADMIN_EMAILS` array in:
`src/components/auth/GoogleLogin.tsx`

```typescript
const ADMIN_EMAILS = [
  'admin@gdgoenka.ac.in',
  'avishkar@gdgoenka.ac.in',
  'newadmin@domain.com', // Add new admin
  // Remove unwanted emails
];
```

## 🐛 Troubleshooting

### "Google OAuth is not configured" message:
- Check that `REACT_APP_GOOGLE_CLIENT_ID` is set in .env file
- Restart the development server after adding environment variables

### "Access denied" for admin email:
- Verify email is exactly the same in `ADMIN_EMAILS` (case-sensitive)
- Check browser console for any error messages

### OAuth popup blocked:
- Allow popups for your domain in browser settings
- Try using a different browser

### Token expired errors:
- Clear browser localStorage and try logging in again
- Check Google Cloud Console for credential issues

## 🔄 Going to Production

1. **Update Authorized Origins** in Google Cloud Console
2. **Add Production Domain**: `https://yourdomain.com`
3. **Update Environment Variables** on your hosting platform
4. **Test thoroughly** with production URLs

## ⚙️ Optional Customizations

### Change Admin Header Styling:
Edit the admin header in `src/components/auth/ProtectedRoute.tsx`

### Modify Login Page Design:
Update the login UI in the same ProtectedRoute component

### Add More Admin Features:
Extend the GoogleUser interface and add more admin-specific functionality

---

**Need Help?** Check the console logs for detailed error messages and debugging information.
