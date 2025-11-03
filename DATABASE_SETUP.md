# Database Setup Guide

## Database Type

This application uses **Firebase Firestore** - a cloud-based NoSQL database. It's **not a local database**, so you don't need to seed data locally.

## Current Database Configuration

- **Firebase Project ID**: `tsi-db-6edf1`
- **Database Type**: Firebase Firestore (cloud)

## Data Collections

The app uses these Firestore collections:

1. **`games`** - Sports events/games
   - Organized by year/month: `games/{year}/{month}/{gameId}`
   - Contains game data, teams, venues, dates, etc.

2. **`teams`** - Team information
   - Document ID: team ID (e.g., `new-york-yankees`)
   - Contains team name, league, sport, venue, etc.

3. **`venues`** - Venue/stadium information
   - Document ID: venue ID (e.g., `yankee-stadium`)
   - Contains venue name, location, timezone, metro IDs, etc.

4. **`metros`** - Metropolitan area information
   - Document ID: metro ID (e.g., `houston`)
   - Contains metro name, city, state, extended metros, etc.

## Current Status

### ✅ What Works (Home Page)
- The home page (`/`) works because it only displays static content
- Client-side Firebase is configured (for potential future use)

### ❌ What Doesn't Work (API Routes)
- API routes fail because **Firebase Admin SDK** needs credentials
- Error: `Service account object must contain a string "project_id" property`

## Setup Options

### Option 1: Use Firebase Admin Credentials (Recommended for Full Functionality)

If you have access to the Firebase project, you need to:

1. **Get Firebase Admin Credentials**:
   - Go to Firebase Console: https://console.firebase.google.com
   - Select project: `tsi-db-6edf1`
   - Go to Project Settings → Service Accounts
   - Click "Generate New Private Key" to download a JSON file

2. **Set Environment Variables**:
   
   Create a `.env.local` file in the project root:
   
   ```bash
   FIREBASE_ADMIN_PROJECT_ID=tsi-db-6edf1
   FIREBASE_ADMIN_CLIENT_EMAIL=your-service-account@tsi-db-6edf1.iam.gserviceaccount.com
   FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"
   ```
   
   **Note**: The private key needs to include the newlines (`\n`) as shown above.

3. **Restart the dev server**:
   ```bash
   npm run dev
   ```

### Option 2: Check if Data Already Exists

The data might already exist in the Firebase project. You can:

1. Check the Firebase Console to see if collections have data
2. If data exists, you just need the Admin credentials to access it
3. No seeding needed - it's a cloud database

### Option 3: Use Client-Side Firebase (Limited)

The client-side Firebase SDK (`utils/firebase.ts`) is already configured. However:
- Firestore security rules would need to allow public reads
- This is less secure and not recommended for production
- Only works if rules allow unauthenticated reads

## Testing the Database Connection

Once you have Admin credentials set up:

```bash
# Test the teams API
curl http://localhost:4000/api/teams

# Should return JSON array of teams instead of 500 error
```

## No Local Seeding Needed

Since this is a **cloud database**, you don't need to:
- ✅ Run migration scripts
- ✅ Seed local database
- ✅ Install local database software
- ✅ Configure local database

The data is stored in Firebase's cloud infrastructure.

## Next Steps

1. **If you have Firebase access**: Set up the `.env.local` file with Admin credentials
2. **If you don't have access**: Ask your friend for:
   - Firebase Admin credentials, OR
   - Access to the Firebase project
3. **If starting fresh**: You'd need to set up a new Firebase project and seed it with data

## Data Structure Examples

See `utils/types.ts` for TypeScript interfaces showing the exact structure of:
- `Game` / `Event`
- `Team`
- `Venue`
- `Metro`
- `Ticketing`

