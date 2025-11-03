
import { adminDb } from "@/utils/firebase-admin";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const venueId = searchParams.get("venueId");

    if (!venueId) {
      return NextResponse.json(
        { error: "Venue ID is required" },
        { status: 400 }
      );
    }

    // Get all teams that use this venue (both regular season and preseason)
    const [regularSeasonTeamsSnapshot, preseasonTeamsSnapshot] = await Promise.all([
      adminDb
        .collection("teams")
        .where("venueId", "==", venueId)
        .get(),
      adminDb
        .collection("teams")
        .where("preseasonVenueId", "==", venueId)
        .get()
    ]);

    // Combine and deduplicate teams
    const teams = [
      ...regularSeasonTeamsSnapshot.docs,
      ...preseasonTeamsSnapshot.docs
    ].reduce((acc, doc) => {
      if (!acc.some(t => t.id === doc.id)) {
        acc.push({ id: doc.id, ...doc.data() });
      }
      return acc;
    }, [] as any[]);

    console.log(`Found ${teams.length} teams for venue ${venueId}`);

    return NextResponse.json({ teams });
  } catch (error) {
    console.error("Error in venue-teams API:", error);
    return NextResponse.json(
      { error: "Failed to fetch teams" },
      { status: 500 }
    );
  }
}