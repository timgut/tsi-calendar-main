import { adminDb } from "@/utils/firebase-admin";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const metroId = searchParams.get("metroId");

    if (!metroId) {
      return NextResponse.json(
        { error: "Metro ID is required" },
        { status: 400 }
      );
    }

    // Get all venues in this metro (primary and extended)
    const [venuesSnapshot, extendedVenuesSnapshot] = await Promise.all([
      adminDb
        .collection("venues")
        .where("metroIds", "array-contains", metroId)
        .get(),
      adminDb
        .collection("venues")
        .where("extendedMetroIds", "array-contains", metroId)
        .get()
    ]);

    const venueIds = new Set([
      ...venuesSnapshot.docs.map(doc => doc.id),
      ...extendedVenuesSnapshot.docs.map(doc => doc.id)
    ]);

    const venues = [
      ...venuesSnapshot.docs,
      ...extendedVenuesSnapshot.docs
    ].reduce((acc, doc) => {
      if (!acc.some(v => v.id === doc.id)) {
        acc.push({ id: doc.id, ...doc.data() });
      }
      return acc;
    }, [] as any[]);


    const [teamsSnapshot, preseasonVenuesSnapshot] = await Promise.all([
      adminDb
        .collection("teams")
        .where("venueId", "in", Array.from(venueIds))
        .get(),
      adminDb
        .collection("teams")
        .where("preseasonVenueId", "in", Array.from(venueIds))
        .get()
    ]);


    const regularSeasonTeams = teamsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    const preseasonTeams = preseasonVenuesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    const teams = [...regularSeasonTeams, ...preseasonTeams];


    return NextResponse.json({
      teams,
      venues
    });
  } catch (error) {
    console.error("Error fetching metro data:", error);
    return NextResponse.json(
      { error: "Failed to fetch metro data" },
      { status: 500 }
    );
  }
}