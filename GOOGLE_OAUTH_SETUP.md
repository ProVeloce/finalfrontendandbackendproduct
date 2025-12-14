# Google OAuth Setup Guide for ProVeloce

## Current Issue
You're seeing `Error 401: invalid_client` because the Google OAuth credentials in the `.env` file are placeholder values. You need to create real credentials from Google Cloud Console.

## Step-by-Step Setup

### Step 1: Go to Google Cloud Console
1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account
3. Create a new project or select an existing one

### Step 2: Enable Google+ API
1. In the left sidebar, go to **APIs & Services** → **Library**
2. Search for "Google+ API" or "Google People API"
3. Click on it and click **Enable**

### Step 3: Configure OAuth Consent Screen
1. Go to **APIs & Services** → **OAuth consent screen**
2. Choose **External** (for testing) or **Internal** (if using Google Workspace)
3. Fill in the required fields:
   - **App name**: ProVeloce
   - **User support email**: your email
   - **Developer contact email**: your email
4. Click **Save and Continue**
5. Add scopes: `email`, `profile`, `openid`
6. Click **Save and Continue**
7. Add test users (your email addresses) if you chose External
8. Click **Save and Continue**

### Step 4: Create OAuth 2.0 Credentials
1. Go to **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. Select **Web application**
4. Configure:
   - **Name**: ProVeloce Web Client
   - **Authorized JavaScript origins**:
     ```
     http://localhost:3001
     http://localhost:8000
     ```
   - **Authorized redirect URIs**:
     ```
     http://localhost:8000/api/auth/google/callback
     ```
5. Click **Create**
6. **Copy the Client ID and Client Secret**

### Step 5: Update Backend .env File
Open `backend/.env` and replace the placeholder values:

```env
# Google OAuth - Replace with your actual credentials
GOOGLE_CLIENT_ID=YOUR_ACTUAL_CLIENT_ID.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=YOUR_ACTUAL_CLIENT_SECRET
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback
FRONTEND_URL=http://localhost:3001
```

### Step 6: Restart the Backend Server
After updating the `.env` file, restart the backend server:

```powershell
# Stop the current backend (Ctrl+C)
# Then restart:
cd backend
py -m uvicorn main:app --reload --port 8000
```

## Testing Google OAuth
1. Open http://localhost:3001/login in your browser
2. Select "Company" or "Expert" role (not Admin)
3. Click "Continue with Google"
4. Sign in with a Google account (must be added as test user if in test mode)
5. You should be redirected back and logged in

## Troubleshooting

### Error 401: invalid_client
- Verify that `GOOGLE_CLIENT_ID` is correct and includes `.apps.googleusercontent.com`
- Check that the client ID matches exactly what's shown in Google Cloud Console

### Error: redirect_uri_mismatch
- Ensure `http://localhost:8000/api/auth/google/callback` is in your Authorized redirect URIs in Google Cloud Console
- The redirect URI must match EXACTLY (including http vs https)

### Error: Access blocked (app not verified)
- If in External mode, add your email to "Test users" in OAuth consent screen
- Or switch to Internal mode if using Google Workspace

### Error: Authentication Failed
- Check browser console and backend logs for detailed errors
- Ensure MongoDB is running
- Ensure both frontend and backend servers are running

## Production Deployment Notes
For production, you'll need to:
1. Add your production domain to Authorized JavaScript origins
2. Add `https://yourdomain.com/api/auth/google/callback` to redirect URIs
3. Submit your app for verification if you want anyone to use it
4. Update `.env` with production URLs:
   ```env
   GOOGLE_REDIRECT_URI=https://api.yourdomain.com/api/auth/google/callback
   FRONTEND_URL=https://app.yourdomain.com
   ```
