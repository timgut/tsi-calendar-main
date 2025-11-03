# Application Routes

This Next.js app uses the App Router, so routes are defined by the file structure in the `app/` directory.

## Defined Routes

### Pages (User-Facing Routes)

1. **`/`** (Home Page)
   - File: `app/page.tsx`
   - Component: `Calendar`

2. **`/teams/[teamId]`** (Dynamic Team Calendar)
   - File: `app/teams/[teamId]/page.tsx`
   - Examples: `/teams/new-york-yankees`, `/teams/los-angeles-lakers`

3. **`/metros/[metroId]`** (Dynamic Metro Calendar)
   - File: `app/metros/[metroId]/page.tsx`
   - Examples: `/metros/houston`, `/metros/phoenix`

4. **`/venues/[venueId]`** (Dynamic Venue Calendar)
   - File: `app/venues/[venueId]/page.tsx`
   - Examples: `/venues/yankee-stadium`, `/venues/td-garden`

5. **`/privacy`** (Privacy Policy)
   - File: `app/privacy/page.tsx`

6. **`/terms`** (Terms of Use)
   - File: `app/terms/page.tsx`

### API Routes (Backend Endpoints)

1. **`/api/events`** - GET events with filters
   - File: `app/api/events/route.ts`
   
2. **`/api/events/by-team`** - GET events by team
   - File: `app/api/events/by-team/route.ts`

3. **`/api/events/by-metro`** - GET events by metro
   - File: `app/api/events/by-metro/route.ts`

4. **`/api/events/by-venue`** - GET events by venue
   - File: `app/api/events/by-venue/route.ts`

5. **`/api/teams`** - GET all teams
   - File: `app/api/teams/route.ts`

6. **`/api/teams/team-venues`** - GET venues for a team
   - File: `app/api/teams/team-venues/route.ts`

7. **`/api/metros`** - GET all metros
   - File: `app/api/metros/route.ts`

8. **`/api/metros/teams-and-venues`** - GET teams and venues for a metro
   - File: `app/api/metros/teams-and-venues/route.ts`

9. **`/api/venues`** - GET venues with filters
   - File: `app/api/venues/route.ts`

10. **`/api/venues/all-venues`** - GET all venues
    - File: `app/api/venues/all-venues/route.ts`

11. **`/api/venues/venue-teams`** - GET teams for a venue
    - File: `app/api/venues/venue-teams/route.ts`

## How Next.js App Router Works

- Each `page.tsx` file creates a route
- `[param]` in folder names creates dynamic routes
- `route.ts` files create API endpoints
- The root `/` route is defined by `app/page.tsx`

## Verification

The server is running and responding correctly. To verify:

```bash
curl http://localhost:4000
```

Should return HTTP 200 with HTML content.

