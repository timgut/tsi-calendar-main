import { adminDb } from "@/utils/firebase-admin";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const metrosRef = adminDb.collection("metros");
    const snapshot = await metrosRef.get();

    const metros = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json(metros);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch metros" },
      { status: 500 }
    );
  }
}
