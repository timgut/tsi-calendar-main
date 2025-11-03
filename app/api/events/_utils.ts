import { adminDb } from "@/utils/firebase-admin";
import { DocumentSnapshot } from "firebase-admin/firestore";

export interface EventFilters {
  leagues?: string[];
  types?: string[];
  sports?: string[];
  startTimes?: string[];
  year: string;
  month: string;
}

export async function processEvents(
  snapshot: DocumentSnapshot[],
  filters: EventFilters
) {
  const events = await Promise.all(
    snapshot.map(async (doc) => {
      const game = doc.data();

      // Apply basic filters
      if (filters.leagues?.length && !filters.leagues.includes(game?.league))
        return null;
      if (filters.types?.length && !filters.types.includes(game?.type))
        return null;
      if (filters.sports?.length && !filters.sports.includes(game?.sport))
        return null;

      try {
        // Fetch related data in parallel
        const [homeTeam, awayTeam, venue] = await Promise.all([
          adminDb.collection("teams").doc(game?.homeTeamId).get(),
          adminDb.collection("teams").doc(game?.awayTeamId).get(),
          adminDb.collection("venues").doc(game?.venueId).get(),
        ]);

        if (!homeTeam.exists || !awayTeam.exists || !venue.exists) return null;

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

  return events.filter(Boolean);
}

export async function fetchEventsFromCollections({
  collections = ["games", "races", "concerts", "tournaments", "general"],
  year,
  month,
  whereClause,
}: {
  collections?: string[];
  year: string;
  month: string;
  whereClause: {
    field: string;
    operator: "==" | "array-contains" | "in";
    value: any;
  };
}) {
  const allEvents = [];

  for (const collection of collections) {
    const eventsRef = adminDb
      .collection(collection)
      .doc(year)
      .collection(month);

    const eventsSnapshot = await eventsRef
      .where(whereClause.field, whereClause.operator, whereClause.value)
      .get();

    const events = eventsSnapshot.docs.map((doc) => {
      const data = doc.data() as any; // Type assertion needed since different collections have different shapes
      return {
        id: doc.id,
        ...data,
        eventType:
          collection === "general" ? "general" : collection.slice(0, -1), // we want to remove the "s" from the end of the collection name to get the event type
      };
    });

    allEvents.push(...events);
  }

  return allEvents;
}
