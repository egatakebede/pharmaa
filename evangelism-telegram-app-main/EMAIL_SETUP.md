# Email OTP Setup Guide

## Quick Setup (5 minutes)

### Step 1: Enable 2-Factor Authentication on Gmail
1. Go to your Google Account: https://myaccount.google.com/security
2. Click "2-Step Verification"
3. Follow the steps to enable 2FA

### Step 2: Generate App Password
1. Visit: https://myaccount.google.com/apppasswords
2. Select "Mail" as the app
3. Select "Windows Computer" as the device
4. Click "Generate"
5. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)

### Step 3: Configure .env File
Open `.env` file and add:
```
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=abcdefghijklmnop
```
**Note:** Remove spaces from the app password

### Step 4: Restart Server
Stop the server (Ctrl+C) and restart it:
```
node server.js
```

## Testing
1. Try logging in as admin
2. Check your email for the OTP code
3. If email fails, OTP will be shown in server console (DEV MODE)

## Troubleshooting

### "Invalid credentials" error
- Make sure you're using App Password, NOT your regular Gmail password
- Remove all spaces from the app password

### Email not received
- Check spam folder
- Verify EMAIL_USER is correct
- Ensure 2FA is enabled on Gmail account

### Still not working?
- Check server console for error messages
- OTP will be logged to console as fallback
