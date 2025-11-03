import { adminDb } from "@/utils/firebase-admin";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get("teamId");

    if (!teamId) {
      return NextResponse.json(
        { error: "Team ID is required" },
        { status: 400 }
      );
    }

    // Get the team document to get both venue IDs
    const teamDoc = await adminDb
      .collection("teams")
      .doc(teamId)
      .get();

    if (!teamDoc.exists) {
      return NextResponse.json(
        { error: "Team not found" },
        { status: 404 }
      );
    }

    const teamData = teamDoc.data();
    const venueIds = new Set([
      teamData?.venueId,
      teamData?.preseasonVenueId
    ].filter(Boolean)); // Remove undefined/null values

    // Get all venues used by this team
    const venuesSnapshot = await adminDb
      .collection("venues")
      .where("__name__", "in", Array.from(venueIds))
      .get();

    const venues = venuesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    console.log(`Found ${venues.length} venues for team ${teamId}`);

    return NextResponse.json({ venues });
  } catch (error) {
    console.error("Error in team-venues API:", error);
    return NextResponse.json(
      { error: "Failed to fetch venues" },
      { status: 500 }
    );
  }
}