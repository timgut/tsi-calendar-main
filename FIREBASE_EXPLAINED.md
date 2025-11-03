# Firebase Client vs Admin SDK - Explained

## Two Different Firebase Setups

This app uses **two different Firebase configurations** for different purposes:

### 1. Client-Side Firebase (`utils/firebase.ts`)
- **SDK**: Firebase Client SDK (`firebase/app`, `firebase/firestore`)
- **Purpose**: Browser/client-side access to Firebase
- **Credentials**: Public API keys (safe to expose in browser)
- **Permissions**: Respects Firestore security rules
- **Used by**: Client components (browser-side code)
- **Status**: ✅ Configured but **NOT currently used** by API routes

### 2. Server-Side Firebase Admin (`utils/firebase-admin.ts`)
- **SDK**: Firebase Admin SDK (`firebase-admin`)
- **Purpose**: Server-side access to Firebase (API routes)
- **Credentials**: Private service account credentials (must be kept secret)
- **Permissions**: Admin privileges (bypasses security rules)
- **Used by**: **ALL API routes** (`/api/*`)
- **Status**: ❌ Missing credentials (needs `.env.local`)

## Why Two Different SDKs?

### Client SDK (Public Keys)
```
✅ Safe to expose in browser
✅ Respects Firestore security rules
✅ Good for user-facing features
❌ Limited by security rules
❌ Cannot perform admin operations
```

### Admin SDK (Private Credentials)
```
✅ Full admin access
✅ Bypasses security rules
✅ Required for server-side operations
❌ Must be kept secret (never commit to git)
❌ Only for server/API routes
```

## Current Status

Looking at your code:

1. **API Routes** (`app/api/*`) → **ALL use `firebase-admin`** (Admin SDK)
   - They import: `import { adminDb } from "@/utils/firebase-admin"`
   - They need: `.env.local` with Admin credentials

2. **Client Components** (`app/components/*`) → **Don't use Firebase directly**
   - They don't import Firebase
   - They call API routes instead

3. **`firebase.ts`** → **Configured but not used by API routes**
   - Has public API keys
   - Could be used for client-side Firebase access
   - But API routes use Admin SDK instead

## Why `.env.local` is Needed

The API routes use `firebase-admin.ts`, which requires:
- `FIREBASE_ADMIN_PROJECT_ID` (same as projectId: `tsi-db-6edf1`)
- `FIREBASE_ADMIN_CLIENT_EMAIL` (service account email)
- `FIREBASE_ADMIN_PRIVATE_KEY` (service account private key)

These are **different** from the public API keys in `firebase.ts`.

## The Error You're Seeing

```
Error: 16 UNAUTHENTICATED: Request had invalid authentication credentials
```

This means:
- API routes are trying to use Admin SDK
- Admin SDK can't authenticate without proper credentials
- The public keys in `firebase.ts` won't work for Admin SDK

## Solution

You need the **Firebase Admin service account credentials** in `.env.local`:

```bash
FIREBASE_ADMIN_PROJECT_ID=tsi-db-6edf1
FIREBASE_ADMIN_CLIENT_EMAIL=something@tsi-db-6edf1.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

These are **different credentials** than what's in `firebase.ts`.

