import { EventFilters } from "../api/events/_utils";

export const getEventByVenue = async (
  venueId: string,
  eventFilters: EventFilters
) => {
  if (!venueId) {
    console.error("No venueId provided");
    return [];
  }

  try {
    const params = new URLSearchParams();
    params.append("venueId", venueId);

    if (eventFilters.leagues)
      params.append("leagues", eventFilters.leagues.join(","));
    if (eventFilters.types)
      params.append("types", eventFilters.types.join(","));
    if (eventFilters.sports)
      params.append("sports", eventFilters.sports.join(","));
    if (eventFilters.startTimes)
      params.append("startTimes", eventFilters.startTimes.join(","));
    if (eventFilters.year) params.append("year", eventFilters.year);
    if (eventFilters.month) params.append("month", eventFilters.month);

    const response = await fetch(
      `/api/events/by-venue?venueId=${venueId}&${params.toString()}`
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching events:", error);
    return [];
  }
};

export const getEventByTeam = async (
  teamId: string,
  eventFilters: EventFilters
) => {
  if (!teamId) {
    console.error("No teamId provided");
    return [];
  }

  const params = new URLSearchParams();
  params.append("teamId", teamId);

  if (eventFilters.leagues)
    params.append("leagues", eventFilters.leagues.join(","));
  if (eventFilters.types) params.append("types", eventFilters.types.join(","));
  if (eventFilters.sports)
    params.append("sports", eventFilters.sports.join(","));
  if (eventFilters.startTimes)
    params.append("startTimes", eventFilters.startTimes.join(","));
  if (eventFilters.year) params.append("year", eventFilters.year);
  if (eventFilters.month) params.append("month", eventFilters.month);

  try {
    const response = await fetch(
      `/api/events/by-team?teamId=${teamId}&${params.toString()}`
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching events:", error);
    return [];
  }
};

export const getEventsByMetro = async (
  metroId: string,
  eventFilters: EventFilters
) => {
  if (!metroId) {
    console.error("No metroId provided");
    return [];
  }

  const params = new URLSearchParams();
  params.append("metroId", metroId);
  if (eventFilters.leagues)
    params.append("leagues", eventFilters.leagues.join(","));
  if (eventFilters.types) params.append("types", eventFilters.types.join(","));
  if (eventFilters.sports)
    params.append("sports", eventFilters.sports.join(","));
  if (eventFilters.startTimes)
    params.append("startTimes", eventFilters.startTimes.join(","));
  if (eventFilters.year) params.append("year", eventFilters.year);
  if (eventFilters.month) params.append("month", eventFilters.month);

  try {
    const response = await fetch(
      `/api/events/by-metro?metroId=${metroId}&${params.toString()}`
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching events:", error);
    return [];
  }
};

export const getVenues = async (
  metroIds?: string[],
  leagues?: string[],
  teamIds?: string[]
) => {
  try {
    const response = await fetch(
      `/api/venues?metroIds=${metroIds}&leagues=${leagues}&teamIds=${teamIds}`
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching venues:", error);
    return [];
  }
};

export const getAllTeams = async () => {
  try {
    const response = await fetch(`/api/teams`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching teams:", error);
    return [];
  }
};

export const getAllVenues = async () => {
  try {
    const response = await fetch(`/api/venues/all-venues`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching venues:", error);
    return [];
  }
};

export const getTeamVenues = async (teamId: string) => {
  if (!teamId) {
    console.error("No teamId provided");
    return { venues: [], metros: [] };
  }

  try {
    const response = await fetch(`/api/teams/team-venues?teamId=${teamId}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching team data:", error);
    return { venues: [], metros: [] };
  }
};

export const getVenueTeams = async (venueId: string) => {
  if (!venueId) {
    console.error("No venueId provided");
    return { teams: [], metros: [] };
  }

  try {
    const response = await fetch(`/api/venues/venue-teams?venueId=${venueId}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching venue data:", error);
    return { teams: [], metros: [] };
  }
};

export const getTeamsAndVenuesByMetro = async (metroId: string) => {
  if (!metroId) {
    console.error("No metroId provided");
    return { teams: [], venues: [] };
  }

  try {
    const response = await fetch(
      `/api/metros/teams-and-venues?metroId=${metroId}`
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching teams by metro:", error);
    return { teams: [], venues: [] };
  }
};

export const getMetros = async () => {
  try {
    const response = await fetch(`/api/metros`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching metros:", error);
    return [];
  }
};
