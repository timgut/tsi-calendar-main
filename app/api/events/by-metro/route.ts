import { adminDb } from "@/utils/firebase-admin";
import { NextResponse } from "next/server";
import { fetchEventsFromCollections } from "../_utils";
import { Venue, Team } from "@/utils/types";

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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const metroId = searchParams.get("metroId");
  const showExtended = searchParams.get("showExtendedMetros") === "true";
  const year = searchParams.get("year") || new Date().getFullYear().toString();
  const month = (
    searchParams.get("month") || (new Date().getMonth() + 1).toString()
  ).padStart(2, "0");


  if (!metroId) {
    console.log("No metroId provided");
    return NextResponse.json(
      { error: "Metro ID is required" },
      { status: 400 }
    );
  }

  try {
    // Get the metro data to get extended metros
    const metroDoc = await adminDb.collection("metros").doc(metroId).get();

    const metroData = metroDoc.data();

    const extendedMetroIds = showExtended
      ? metroData?.extendedMetroIds || []
      : [];

    // Get all relevant metro IDs
    const allMetroIds = [metroId, ...(showExtended ? extendedMetroIds : [])];

    // First get all venues in the metro
    const venuesQuery = adminDb
      .collection("venues")
      .where("metroIds", "array-contains-any", allMetroIds);
    const venuesSnapshot = await venuesQuery.get();

    const initialVenueIds = venuesSnapshot.docs.map((doc) => doc.id);

    // Then get all teams that call these venues home

    let teamsWithTheseVenues;
    let teamIds: string[] = [];

    if (initialVenueIds.length > 0) {
      const teamsWithTheseVenuesQuery = adminDb
        .collection("teams")
        .where("venueId", "in", initialVenueIds);
      teamsWithTheseVenues = await teamsWithTheseVenuesQuery.get();
      teamIds = teamsWithTheseVenues.docs.map((doc) => doc.id);
    } else {
      console.log(`No venues found, so no teams to fetch`);
      teamsWithTheseVenues = { docs: [] };
    }

    // Now fetch events TWO ways:

    // 1. Events at these venues
    let venueBasedEvents = [];
    if (initialVenueIds.length > 0) {
      venueBasedEvents = await fetchEventsFromCollections({
        year,
        month,
        whereClause: {
          field: "venueId",
          operator: "in",
          value: initialVenueIds,
        },
      });
    } else {
      console.log(`No venues to fetch events for`);
    }

    // 2. Events where these teams are the home team
    let teamBasedEvents = [];
    if (teamIds.length > 0) {
      teamBasedEvents = await fetchEventsFromCollections({
        year,
        month,
        whereClause: {
          field: "homeTeamId",
          operator: "in",
          value: teamIds,
        },
      });
    } else {
      console.log(`No teams to fetch events for`);
    }

    // Combine all events (we can handle filtering out unwanted ones later)
    const allEvents = [...venueBasedEvents, ...teamBasedEvents];

    // Get unique team IDs from games only
    const gameEvents = allEvents.filter((event) => event.eventType === "game");

    const uniqueTeamIds = new Set(
      gameEvents.flatMap((game) =>
        [game.homeTeamId, game.awayTeamId].filter(Boolean)
      )
    );

    // Fetch teams data if needed
    let teamsDataForUnique = [];
    let teamDataMap = new Map();

    if (uniqueTeamIds.size > 0) {
      teamsDataForUnique = await Promise.all(
        Array.from(uniqueTeamIds).map((id) =>
          adminDb.collection("teams").doc(id).get()
        )
      );

      // Create maps
      teamDataMap = new Map(
        teamsDataForUnique.map((snap) => {
          return [snap.id, { ...(snap.data() as Team) }];
        })
      );
    } else {
      console.log(`No unique team IDs to fetch data for`);
    }

    const venueDataMap = new Map(
      venuesSnapshot.docs.map((doc) => {
        return [doc.id, { ...(doc.data() as Venue) }];
      })
    );

    // Keep track of our metro's valid venues
    const metroVenueIds = new Set(initialVenueIds);

    // Filter events to only include those at venues in our metro
    const filteredEvents = allEvents.filter((event) => {
      // If the event's venue is in our metro, keep it
      if (metroVenueIds.has(event.venueId)) {
        return true;
      }

      // For non-locked games, check if the team's venue (that we would use) is in our metro
      if (event.eventType === "game" && !event.locked && !event.isNeutralSite) {
        const homeTeam = teamDataMap.get(event.homeTeamId);
        if (homeTeam) {
          const teamVenueId =
            event.type === "preseason" && homeTeam.preseasonVenueId
              ? homeTeam.preseasonVenueId
              : homeTeam.venueId;
          return metroVenueIds.has(teamVenueId);
        }
      }

      return false;
    });

    // Use filteredEvents instead of allEvents in the rest of the processing
    const uniqueEvents = filteredEvents.reduce((unique: any[], event: any) => {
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

    // Check if uniqueEvents is empty
    if (uniqueEvents.length === 0) {
      console.log(`No events found, returning empty array`);
      return NextResponse.json([]);
    }

    const processedEvents = uniqueEvents
      .map((event) => {
        const baseEvent = {
          id: event.id || null,
          sport: event.sport || null,
          type: event.type || null,
          league: event.league || null,
          startDate: event.startDate || null,
          startTime: event.startTime || null,
          promotion: event.promotion || null,
          endTime: event.endTime || null,
          endDate: event.endDate || null,
          venue: venueDataMap.get(
            event.homeTeamId
              ? teamDataMap.get(event.homeTeamId)?.venueId || event.venueId
              : event.venueId
          ),
          isNeutralSite: event.isNeutralSite || false,
          stadiumGuideLink:
            venueDataMap.get(event.venueId)?.stadiumGuideLink || null,
          ticketing: event.ticketing || null,
          eventType: event.eventType || null,
          extendedMetroIds: extendedMetroIds || null,
          timezone: venueDataMap.get(event.venueId)?.timezone || null,
        };

        if (event.eventType === "game") {
          const homeTeam = teamDataMap.get(event.homeTeamId);
          let venueId = event.venueId;

          if (!event.locked && !event.isNeutralSite && homeTeam) {
            if (event.type === "preseason" && homeTeam.preseasonVenueId) {
              venueId = homeTeam.preseasonVenueId;
            } else {
              venueId = homeTeam.venueId;
            }
          }

          if (!venueId) {
            console.log(`No venue found for event ${event.id}`);
            return null;
          }

          const venue = venueId ? venueDataMap.get(venueId) : null;

          const venueTicketing = venue
            ? venue?.ticketing?.officialTicketLink
            : null;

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

          const homeTeamData = teamDataMap.get(event.homeTeamId);
          const awayTeamData = teamDataMap.get(event.awayTeamId);

          return {
            ...baseEvent,
            name: `${teamDataMap.get(event.awayTeamId)?.name} @ ${
              teamDataMap.get(event.homeTeamId)?.name
            }`,
            homeTeam: teamDataMap.get(event.homeTeamId),
            awayTeam: teamDataMap.get(event.awayTeamId),
            venue: venue,
            ticketing: {
              ...event.ticketing,
              officialTicketLink,
            },
          };
        }

        if (event.eventType === "concert") {
          return {
            ...baseEvent,
            name: event.artist || null,
            tourName: event.tourName || null,
            supportingActs: event.supportingActs || null,
            genre: event.genre || null,
          };
        }

        if (event.eventType === "race") {
          return {
            ...baseEvent,
            name: event.raceName || null,
            series: event.series || null,
          };
        }

        if (event.eventType === "tournament") {
          return {
            ...baseEvent,
            name: event.tournamentName || null,
          };
        }

        if (event.eventType === "general") {
            const venue = venueDataMap.get(event.venueId);
          const venueTicketing = venue?.ticketing?.officialTicketLink;
          
          let officialTicketLink = undefined;

          if (venueTicketing) {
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

          return {
            ...baseEvent,
            name: event.eventName || event.name || "General Event",
            ticketing: {
              ...event.ticketing,
              officialTicketLink,
            },
          };
        }

        // Default return for other event types
        return baseEvent;
      })
      .filter(Boolean); // Filter out any null or undefined values

    // Check if processedEvents is null or undefined (shouldn't happen, but just in case)
    if (!processedEvents) {
      console.log(
        `WARNING: processedEvents is null or undefined, returning empty array`
      );
      return NextResponse.json([]);
    }

    return NextResponse.json(processedEvents);
  } catch (error) {
    console.error("Error in by-metro route:", error);
    console.log(
      "Error details:",
      error instanceof Error ? error.message : String(error)
    );
    console.log("Error object type:", Object.prototype.toString.call(error));
    console.log(
      "Error stack:",
      error instanceof Error ? error.stack : "No stack trace"
    );

    // Return a safe error response
    try {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Unknown error" },
        { status: 500 }
      );
    } catch (responseError) {
      console.error("Error creating NextResponse:", responseError);
      // Last resort fallback
      return new NextResponse(
        JSON.stringify({ error: "A server error occurred" }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  }
}
