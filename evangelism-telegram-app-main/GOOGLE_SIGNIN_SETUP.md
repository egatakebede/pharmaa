# Google Sign-In Setup Guide

## Current Implementation Status

### ✅ Completed
1. Firebase configuration updated with real credentials
2. Google Auth Provider added to Firebase
3. Google Sign-In button added to AdminLogin and UserLogin
4. Backend endpoint `/auth/google-login` created
5. Auto-user creation on Google sign-in

### 📋 Files Modified

#### 1. `services/firebase.js`
- Added GoogleAuthProvider
- Added signInWithPopup export
- Updated Firebase config with real credentials

#### 2. `components/AdminLogin.tsx`
- Added handleGoogleSignIn function
- Connected "Continue with Google" button
- Added error handling and logging

#### 3. `components/UserLogin.tsx`
- Added handleGoogleSignIn function
- Connected "Continue with Google" button
- Added error handling

#### 4. `server.js`
- Added `/auth/google-login` endpoint
- Decodes Firebase ID token
- Auto-creates user if doesn't exist
- Returns JWT token

## 🔧 Setup Required

### Step 1: Enable Google Sign-In in Firebase Console
1. Go to https://console.firebase.google.com
2. Select project: `evangelism-bot-auth`
3. Navigate to: Authentication → Sign-in method
4. Click "Google" provider
5. Click "Enable"
6. Save

### Step 2: Add Authorized Domains
In Firebase Console → Authentication → Settings → Authorized domains:
- Add: `localhost`
- Add your production domain when deploying

### Step 3: Restart Services
```bash
# Stop server (Ctrl+C)
# Restart server
npm run server

# Restart frontend (if needed)
npm run dev
```

## 🐛 Troubleshooting

### Error: "Failed to fetch"
**Cause:** Server not running or wrong port
**Fix:** 
- Check server is running on port 3001
- Open http://localhost:3001 in browser to verify
- Check server terminal for errors

### Error: "Firebase: Error (auth/unauthorized-domain)"
**Cause:** Domain not authorized in Firebase
**Fix:** Add domain to Firebase Console → Authentication → Authorized domains

### Error: "Google login failed"
**Cause:** Google provider not enabled in Firebase
**Fix:** Enable Google sign-in method in Firebase Console

### Error: "Cannot read properties of undefined"
**Cause:** Firebase not initialized properly
**Fix:** Check firebase.js exports are correct

## 🔍 Testing

### Test Google Sign-In:
1. Open app in browser
2. Click "Continue with Google"
3. Select Google account
4. Check browser console (F12) for logs:
   - "Sending token to server..."
   - "Response status: 200"
5. Should redirect to dashboard

### Check Server Logs:
```bash
# Should see in server terminal:
Google login error: [if any error]
Server running on port 3001
```

## 📝 Current Configuration

**Firebase Project:** evangelism-bot-auth
**API Key:** AIzaSyDoURYtQnVH-d4fslzmsfruOu_DSkyXRZw
**Auth Domain:** evangelism-bot-auth.firebaseapp.com
**Project ID:** evangelism-bot-auth

## 🔐 Security Notes

⚠️ **IMPORTANT:** The current implementation decodes JWT without verification (line in server.js):
```javascript
// NOT SECURE - just for demo
const payload = JSON.parse(Buffer.from(base64, 'base64').toString());
```

**For Production:** Install Firebase Admin SDK and verify tokens properly:
```bash
npm install firebase-admin
```

Then update server.js to verify tokens securely.

## 📞 Support

If issues persist:
1. Check browser console (F12) for errors
2. Check server terminal for errors
3. Verify Firebase Console settings
4. Ensure all files saved and server restarted
