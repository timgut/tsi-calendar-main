import { DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/utils/firebase-admin";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    let allTeams: DocumentData[] = [];
    
      const teamsSnapshot = await adminDb
        .collection("teams")
        .get();

      const leagueTeams = teamsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

    allTeams = [...allTeams, ...leagueTeams];

    return NextResponse.json(allTeams);
  } catch (error) {
    console.error("Error in teams API:", error);
    return NextResponse.json(
      { error: "Failed to fetch teams" },
      { status: 500 }
    );
  }
}