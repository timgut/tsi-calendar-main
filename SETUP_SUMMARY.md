# Setup Summary

## Database: Firebase Firestore (Cloud-Based)

**No local database setup needed** - this app uses **Firebase Firestore**, which is a cloud-hosted NoSQL database.

- **Project**: `tsi-db-6edf1`
- **Type**: Cloud database (data lives in Google's servers)
- **No seeding needed** - data either exists in Firebase or needs to be added there

## Current Status

### ✅ Working
- **Home page** (`/`) - displays static content
- **Server running** on port 4000
- **Client-side Firebase** configured (read-only if rules allow)

### ❌ Not Working (Missing Credentials)
- **API routes** (`/api/*`) - need Firebase Admin credentials
- Error: `Service account object must contain a string "project_id" property`

## Quick Setup

### To Enable API Routes:

1. **Create `.env.local` file** in project root:
   ```bash
   FIREBASE_ADMIN_PROJECT_ID=tsi-db-6edf1
   FIREBASE_ADMIN_CLIENT_EMAIL=your-service-account@tsi-db-6edf1.iam.gserviceaccount.com
   FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY_HERE\n-----END PRIVATE KEY-----\n"
   ```

2. **Get credentials from**:
   - Firebase Console: https://console.firebase.google.com
   - Project Settings → Service Accounts
   - Generate New Private Key

3. **Restart server**: The dev server will automatically pick up `.env.local`

## What You Need from Your Friend

Ask for:
1. **Firebase Admin service account credentials**, OR
2. **Access to Firebase Console** (to generate credentials yourself)

## Data Structure

The app expects these Firestore collections:
- `games` - organized by year/month (e.g., `games/2024/11`)
- `teams` - team information
- `venues` - venue/stadium information  
- `metros` - metropolitan area information

See `utils/types.ts` for full data schemas.

