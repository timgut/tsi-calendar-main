import { adminDb } from "@/utils/firebase-admin";
import { NextResponse } from "next/server";
import { fetchEventsFromCollections } from "../_utils";
import { Venue } from "@/utils/types";

const extractTicketingNameFromUrl = (url: string | null) => {
  if (!url) return null;
  const urlObj = new URL(url);
  const hostName = urlObj.hostname.replace("www.", "");
  const convertHostNameToTicketingName = (hostName: string) => {
    switch (hostName) {
      case "ticketmaster.com":
        return "Ticketmaster";
      case "seatgeek.com":
        return "SeatGeek";
      case "vividseats.com":
        return "Vivid Seats";
      case "gametime.com":
        return "GameTime";
      case "stubhub.com":
        return "StubHub";
      case "ticketfly.com":
        return "Ticketfly";
      case "ticketweb.com":
        return "TicketWeb";
      case "ticketnetwork.com":
        return "TicketNetwork";
      default:
        return hostName;
    }
  };
  return convertHostNameToTicketingName(hostName);
};

function areEventsLikelyDuplicates(event1: any, event2: any): boolean {
  // Same exact date and time
  const sameDateTime =
    event1.startDate === event2.startDate &&
    event1.startTime === event2.startTime;

  if (event1.eventType === "game" && event2.eventType === "game") {
    // For games, check teams and venue
    return (
      sameDateTime &&
      event1.homeTeamId === event2.homeTeamId &&
      event1.awayTeamId === event2.awayTeamId &&
      event1.venueId === event2.venueId
    );
  }

  if (event1.eventType === "concert" && event2.eventType === "concert") {
    // For concerts, check artist and venue
    return (
      sameDateTime &&
      event1.artist === event2.artist &&
      event1.venueId === event2.venueId
    );
  }

  // For other events, check name and venue
  return (
    sameDateTime &&
    event1.name === event2.name &&
    event1.venueId === event2.venueId
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const venueId = searchParams.get("venueId");
  const year = searchParams.get("year") || new Date().getFullYear().toString();
  const month =
    searchParams.get("month")?.padStart(2, "0") ||
    (new Date().getMonth() + 1).toString().padStart(2, "0");

  if (!venueId) {
    return NextResponse.json(
      { error: "Venue ID is required" },
      { status: 400 }
    );
  }

  try {
    // First get all teams that call this venue home
    const teamsWithThisVenueQuery = adminDb
      .collection("teams")
      .where("venueId", "==", venueId);
    const teamsWithThisVenue = await teamsWithThisVenueQuery.get();
    const teamIds = teamsWithThisVenue.docs.map((doc) => doc.id);

    // Now fetch events TWO ways:
    // 1. Events at this venue directly
    const venueBasedEvents = await fetchEventsFromCollections({
      year,
      month,
      whereClause: {
        field: "venueId",
        operator: "==",
        value: venueId,
      },
    });

    // 2. Events where these teams are the home team
    const teamBasedEvents =
      teamIds.length > 0
        ? await fetchEventsFromCollections({
            year,
            month,
            whereClause: {
              field: "homeTeamId",
              operator: "in",
              value: teamIds,
            },
          })
        : [];

    // Combine all events
    const allEvents = [...venueBasedEvents, ...teamBasedEvents];

    /*
     * We need to fetch events in two ways because of how venue assignment works:
     * 1. Direct venue assignment: Events that are explicitly set to happen at this venue
     *    (like concerts, locked games, or neutral site games)
     * 2. Team-based venue assignment: For non-locked games, we use the team's home venue
     *    rather than the event's venue
     *
     * Ideally, we'd be able to query: "Give me all events where either:
     *   - venueId equals this venue OR
     *   - (homeTeamId is one of our teams AND event is not locked AND not neutral site)"
     *
     * However, Firestore doesn't support OR queries across different fields.
     * So we have to do two separate queries and combine them, which means
     * we'll get some duplicates that we need to filter out.
     */

    // Deduplicate events
    const uniqueEvents = allEvents.reduce((unique: any[], event: any) => {
      // Check if we already have a likely duplicate
      const isDuplicate = unique.some((existingEvent) =>
        areEventsLikelyDuplicates(existingEvent, event)
      );

      // If no duplicate found, add to unique array
      if (!isDuplicate) {
        unique.push(event);
      }

      return unique;
    }, []);

    // Use uniqueEvents instead of allEvents for the rest of the processing
    const gameEvents = uniqueEvents.filter(
      (event) => event.eventType === "game"
    );

    // Get unique team IDs from all games
    const uniqueTeamIds = new Set(
      gameEvents.flatMap((game) =>
        [game.homeTeamId, game.awayTeamId].filter(Boolean)
      )
    );

    // Fetch teams data BEFORE filtering
    const teamsData =
      uniqueTeamIds.size > 0
        ? await Promise.all(
            Array.from(uniqueTeamIds).map((id) =>
              adminDb.collection("teams").doc(id).get()
            )
          )
        : [];

    // Create team data map BEFORE filtering
    const teamDataMap = new Map(
      teamsData.map((snap) => [
        snap.id,
        { id: snap.id, ...(snap.data() as any) },
      ])
    );

    // Now we can filter with access to teamDataMap
    const filteredEvents = uniqueEvents.filter((event) => {
      // If the event is directly at this venue, keep it
      if (event.venueId === venueId) {
        return true;
      }

      // For non-locked games, check if this is the team's home venue
      if (event.eventType === "game" && !event.locked && !event.isNeutralSite) {
        const homeTeam = teamDataMap.get(event.homeTeamId);
        if (homeTeam) {
          const teamVenueId =
            event.type === "preseason" && homeTeam.preseasonVenueId
              ? homeTeam.preseasonVenueId
              : homeTeam.venueId;
          return teamVenueId === venueId;
        }
      }

      return false;
    });

    // Get venue data
    const venueDoc = await adminDb.collection("venues").doc(venueId).get();
    const data = venueDoc.data();
    const venueData = {
      id: venueDoc.id,
      name: data?.name,
      city: data?.city,
      state: data?.state,
      country: data?.country,
      metroIds: data?.metroIds || [],
      stadiumGuideLink: data?.stadiumGuideLink || null,
      timezone: data?.timezone || "America/New_York",
      ticketing: data?.ticketing || null,
    } as Venue;

    // Process events
    const processedEvents = filteredEvents.map((event) => {
      // Process ticketing information
      const venueTicketing = venueData?.ticketing?.officialTicketLink;
      let officialTicketLink = undefined;

      // Only use venue ticketing for games, races, and tournaments
      if (
        ["game", "race", "tournament"].includes(event.eventType) &&
        venueTicketing
      ) {
        officialTicketLink = {
          url: venueTicketing.url,
          name: extractTicketingNameFromUrl(venueTicketing.url),
        };
      }

      // Override with event-specific ticketing if it exists
      if (event.ticketing?.officialTicketLink?.url) {
        officialTicketLink = {
          url: event.ticketing.officialTicketLink.url,
          name: extractTicketingNameFromUrl(
            event.ticketing.officialTicketLink.url
          ),
        };
      }

      if (event.eventType === "game") {
        const homeTeam = teamDataMap.get(event.homeTeamId);
        let actualVenueId = event.venueId;

        if (!event.locked && homeTeam && !event.isNeutralSite) {
          if (
            event.type === "preseason" &&
            homeTeam.preseasonVenueId === venueId
          ) {
            actualVenueId = homeTeam.preseasonVenueId;
          } else if (homeTeam.venueId === venueId) {
            actualVenueId = homeTeam.venueId;
          }
        }

        return {
          ...event,
          name: `${teamDataMap.get(event.awayTeamId)?.name} @ ${
            teamDataMap.get(event.homeTeamId)?.name
          }`,
          homeTeam: teamDataMap.get(event.homeTeamId),
          awayTeam: teamDataMap.get(event.awayTeamId),
          stadiumGuideLink: venueData.stadiumGuideLink,
          promotion: event.promotion || null,
          venue: { ...venueData, id: actualVenueId },
          ticketing: {
            ...event.ticketing,
            officialTicketLink,
          },
        };
      }

      if (event.eventType === "concert") {
        return {
          ...event,
          name: event.artist,
          venue: venueData,
          stadiumGuideLink: venueData.stadiumGuideLink,
          ticketing: {
            ...event.ticketing,
            officialTicketLink,
          },
          promotion: event.promotion || null,
        };
      }

      if (event.eventType === "race") {
        return {
          ...event,
          name: event.raceName,
          venue: venueData,
          stadiumGuideLink: venueData.stadiumGuideLink,
          ticketing: {
            ...event.ticketing,
            officialTicketLink,
          },
          promotion: event.promotion || null,
        };
      }

      if (event.eventType === "tournament") {
        return {
          ...event,
          name: event.tournamentName,
          venue: venueData,
          stadiumGuideLink: venueData.stadiumGuideLink,
          ticketing: {
            ...event.ticketing,
            officialTicketLink,
          },
          promotion: event.promotion || null,
        };
      }

      if (event.eventType === "general") {
        return {
          ...event,
          name: event.eventName || event.name || "General Event",
          venue: venueData,
          stadiumGuideLink: venueData.stadiumGuideLink,
          ticketing: {
            ...event.ticketing,
            officialTicketLink,
          },
          promotion: event.promotion || null,
        };
      }

      return {
        ...event,
        venue: venueData,
        stadiumGuideLink: venueData.stadiumGuideLink,
        ticketing: {
          ...event.ticketing,
          officialTicketLink,
        },
        promotion: event.promotion || null,
      };
    });

    return NextResponse.json(processedEvents);
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}
