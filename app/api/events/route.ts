import { adminDb } from "@/utils/firebase-admin";
import { DocumentData } from "firebase-admin/firestore";
import { CollectionReference, Query } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  // Get array parameters by splitting comma-separated values
  const leagues = searchParams.get("leagues")?.split(",") || [];
  const types = searchParams.get("types")?.split(",") || [];
  const sports = searchParams.get("sports")?.split(",") || [];
  const metros = searchParams.get("metros")?.split(",") || [];
  const teams = searchParams.get("teams")?.split(",") || [];
  const venueId = searchParams.get("venueId");

  // Get single value parameters
  const year = searchParams.get("year") || new Date().getFullYear().toString();
  const month =
    searchParams.get("month") ||
    (new Date().getMonth() + 1).toString().padStart(2, "0");

  try {
    const gamesRef = adminDb.collection("games").doc(year).collection(month);
    let query: Query = gamesRef as CollectionReference<DocumentData>;

    // Add venue filter first (most specific)
    if (venueId) {
      query = query.where("venueId", "==", venueId);
    }

    if (metros.length > 0) {
      query = query.where("metroIds", "array-contains-any", metros);
    }

    // Add other filters
    if (leagues.length > 0) query = query.where("league", "in", leagues);
    if (types.length > 0) query = query.where("type", "in", types);
    if (sports.length > 0) query = query.where("sport", "in", sports);

    // Date range filter last
    const startDate = `${year}-${month.padStart(2, "0")}-01T00:00:00.000Z`;
    let nextYear = year;
    let nextMonth = "01";

    if (month !== "12") {
      nextMonth = (parseInt(month) + 1).toString().padStart(2, "0");
    } else {
      nextYear = (parseInt(year) + 1).toString();
    }

    const endDate = `${nextYear}-${nextMonth}-01T00:00:00.000Z`;

    const snapshot = await query.get();

    // Add more detailed logging here
    const events = await Promise.all(
      snapshot.docs.map(async (doc) => {
        const game = doc.data();

        // Filter by teams if specified
        if (
          teams.length > 0 &&
          !teams.includes(game.homeTeamId) &&
          !teams.includes(game.awayTeamId)
        ) {
          return null;
        }

        // Filter by metros if specified
        if (metros.length > 0) {
          const venue = await adminDb
            .collection("venues")
            .doc(game.venueId)
            .get();
          const venueData = venue.data();
          if (!venueData?.metroIds?.some((id: string) => metros.includes(id))) {
            return null;
          }
        }

        try {
          // Fetch related data in parallel
          const [homeTeam, awayTeam, venue] = await Promise.all([
            adminDb.collection("teams").doc(game.homeTeamId).get(),
            adminDb.collection("teams").doc(game.awayTeamId).get(),
            adminDb.collection("venues").doc(game.venueId).get(),
          ]);

          // Add validation for required data
          if (!homeTeam.exists || !awayTeam.exists || !venue.exists) {
            return null;
          }

          return {
            id: doc.id,
            ...game,
            homeTeam: homeTeam.data(),
            awayTeam: awayTeam.data(),
            venue: venue.data(),
            name: `${homeTeam.data()?.name} vs ${awayTeam.data()?.name}`,
          };
        } catch (error) {
          console.error("Error processing event:", error);
          return null;
        }
      })
    );

    // Filter out null values and log final count
    const validEvents = events.filter(Boolean);

    return NextResponse.json(validEvents);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch games" },
      { status: 500 }
    );
  }
}
