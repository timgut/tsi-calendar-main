import { adminDb } from "@/utils/firebase-admin";
import { NextResponse } from "next/server";
import { Event, Game, Team, Venue } from "@/utils/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const teamId = searchParams.get("teamId");
  const year = searchParams.get("year");
  const month = searchParams.get("month")?.padStart(2, "0");

  if (!teamId) {
    return NextResponse.json({ error: "Team ID is required" }, { status: 400 });
  }

  try {
    const gamesRef = adminDb
      .collection("games")
      .doc(year || new Date().getFullYear().toString())
      .collection(
        month || (new Date().getMonth() + 1).toString().padStart(2, "0")
      );

    // Get all documents in the collection
    const querySnapshot = await gamesRef.get();

    // Filter games where either homeTeamId or awayTeamId matches teamId
    const games = querySnapshot.docs
      .filter((doc) => {
        const data = doc.data();
        const matches =
          data.homeTeamId === teamId || data.awayTeamId === teamId;
        return matches;
      })
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Game[];

    // Get unique team IDs from all games
    const teamIds = new Set(
      games.flatMap((game) =>
        [game.homeTeamId, game.awayTeamId].filter(Boolean)
      )
    );

    // Fetch all team data in parallel
    const teamsSnapshot = await Promise.all(
      Array.from(teamIds).map((id) => adminDb.collection("teams").doc(id).get())
    );

    // Create a map of team data
    const teamDataMap = new Map(
      teamsSnapshot.map((snap) => [snap.id, snap.data() as Team])
    );

  // Get unique venue IDs from both games and teams
const combinedVenueIds = new Set(
  games.flatMap(game => {
    const venues = [game.venueId]; // Start with game venue
    
    // Add home team's venues if they exist
    const homeTeam = teamDataMap.get(game.homeTeamId);
    if (homeTeam) {
      if (homeTeam.venueId) venues.push(homeTeam.venueId);
      if (homeTeam.preseasonVenueId && homeTeam.preseasonVenueId !== "no preseason venue id") {
        venues.push(homeTeam.preseasonVenueId);
      }
    }
    
    return venues.filter(Boolean); // Remove any undefined/null values
  })
);

    const venuesSnapshot = await Promise.all(
      Array.from(combinedVenueIds).map((id) =>
        adminDb.collection("venues").doc(id).get()
      )
    );

    const venueDataMap = new Map(
      venuesSnapshot.map((snap) => [snap.id, snap.data() as Venue])
    );

    const events: Event[] = games.map((game) => {
      const isHomeTeam = game.homeTeamId === teamId; //check if the current team is the home team to avoid duplicates
      const homeTeamData = teamDataMap.get(game.homeTeamId);

      let venueId = game.venueId; // fallback to game's venue

      if (
        !game.locked &&
        game.homeTeamId &&
        homeTeamData &&
        !game.isNeutralSite
      ) {
        if (
          game.type === "preseason" &&
          homeTeamData.preseasonVenueId &&
          homeTeamData.preseasonVenueId !== "no preseason venue id"
        ) {
          venueId = homeTeamData.preseasonVenueId;
        } else {
          venueId = homeTeamData.venueId;
        }
      }

      const extractTicketingNameFromUrl = (url: string | null | undefined) => {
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
            default:
              return hostName;
          }
        };
        return convertHostNameToTicketingName(hostName);
      };

      const venueTicketing =
        venueDataMap.get(venueId)?.ticketing?.officialTicketLink;
      let officialTicketLink = venueTicketing
        ? {
            url: venueTicketing.url,
            name: extractTicketingNameFromUrl(venueTicketing.url),
          }
        : undefined;

      if (game.ticketing?.officialTicketLink?.url) {
        officialTicketLink = {
          url: game.ticketing.officialTicketLink.url,
          name: extractTicketingNameFromUrl(
            game.ticketing.officialTicketLink.url
          ),
        };
      }


      return {
        id: game.id,
        name: `${teamDataMap.get(game.awayTeamId)?.name} @ ${
          teamDataMap.get(game.homeTeamId)?.name
        }`,
        sport: game.sport,
        type: game.type,
        league: game.league,
        startDate: game.startDate,
        startTime: game.startTime,
        promotion: game.promotion,
        venue: venueDataMap.get(venueId),
        homeTeam: teamDataMap.get(game.homeTeamId),
        awayTeam: teamDataMap.get(game.awayTeamId),
        homeOrAway: isHomeTeam ? "home" : "away",
        isNeutralSite: game.isNeutralSite,
        stadiumGuideLink: venueDataMap.get(game.venueId)?.stadiumGuideLink,
        ticketing: {
          ...game.ticketing,
          officialTicketLink: officialTicketLink,
        },
        eventType: "game",
        timezone: venueDataMap.get(game.venueId)?.timezone,
      };
    });
    //make sure that there are no duplicate events

    return NextResponse.json(events);
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}
