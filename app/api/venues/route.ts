import { adminDb } from "@/utils/firebase-admin";
import {
  CollectionReference,
  DocumentData,
  Query,
} from "firebase-admin/firestore";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const metroIds = searchParams.get("metroIds")?.split(",").filter(Boolean);
    const leagues = searchParams.get("leagues")?.split(",").filter(Boolean);
    const teamIds = searchParams.get("teamIds")?.split(",").filter(Boolean);

    let query: Query = adminDb.collection(
      "venues"
    ) as CollectionReference<DocumentData>;

    if (metroIds?.length) {
      query = query.where("metroId", "in", metroIds);
    }

    if (leagues?.length) {
      query = query.where("leagues", "array-contains-any", leagues);
    }

    if (teamIds?.length) {
      query = query.where("teamIds", "array-contains-any", teamIds);
    }

    const snapshot = await query.get();

    const venues = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json(venues);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch venues" },
      { status: 500 }
    );
  }
}
