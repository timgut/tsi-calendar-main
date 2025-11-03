import { Timestamp } from "firebase-admin/firestore";

export interface Game {
  id: string; // homeTeam-awayTeam-startDate-startTime
  homeTeamId: string;
  awayTeamId: string;
  startDate: any;
  startTime: string; // always use local time of the venue
  endTime?: string;
  venueId: string;
  sport: Sport;
  league: League;
  type: GameType;
  promotion?: Promotion;
  stadiumGuideLink?: string;
  ticketing?: Ticketing;
  isNeutralSite: boolean;
  locked?: boolean;
}

export interface Event {
  id: string; // depends on the event type
  name: string;
  homeTeam?: Team;
  awayTeam?: Team;
  startDate: any;
  startTime: string; // always use local time of the venue
  endDate?: any;
  endTime?: string;
  homeOrAway?: "home" | "away" | "neutral";
  venue?: Venue;
  sport: Sport;
  league: League;
  type: GameType;
  eventType?: "game" | "concert" | "race" | "tournament" | "general" | "other";
  stadiumGuideLink?: string;
  ticketing?: Ticketing;
  isNeutralSite: boolean;
  promotion?: Promotion;
  metro?: Metro;
  artist?: string;
  tourName?: string;
  series?: string;
  tournamentName?: string;
  raceName?: string;
  genre?: ConcertGenre[];
  supportingActs?: string[];
}

export interface Promotion {
  id: string;
  name: string;
  link?: string;
  image?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface SportEvent {
  id: string;
  sport: Sport;
  league: League;
  summary: string;
  startDate: any;
  startTime: string;
  endDate?: any;
  endTime?: string;
  location?: string;
  type: GameType;
  venueId: string;
  ticketing?: Ticketing;
  locked?: boolean;
  promotion?: Promotion;
}

export interface Race extends SportEvent {
  raceName: string;
  series?: string;
}

export interface Tournament extends SportEvent {
  tournamentName: string;
}

export type Sport =
  | "soccer"
  | "baseball"
  | "basketball"
  | "hockey"
  | "football"
  | "tennis"
  | "golf"
  | "nascar"
  | "formula1"
  | "indycar"
  | "multi-sport";

export type League =
  | "MLB"
  | "NFL"
  | "NBA"
  | "NHL"
  | "MLS"
  | "PREMIER"
  | "CFL"
  | "WNBA"
  | "NWSL"
  | "ATP"
  | "WTA"
  | "PGA"
  | "MILB-AAA"
  | "F1"
  | "LPGA"
  | "NASCAR"
  | "INDYCAR"
  | "NCAA"
  | "NCAAF"
  | "NCAAMBB"
  | "NCAAWBB"
  | "LIVGOLF"
  | "UFC"
  | "MMA"
  | "WWE"
  | "TRIPLE_CROWN"
  | "other";

export type GameType =
  | "regular"
  | "playoff"
  | "exhibition"
  | "all-star"
  | "preseason"
  | "postseason"
  | "spring-training"
  | "grand-prix"
  | "qualifying"
  | "qualifier"
  | "practice"
  | "major"
  | "championship"
  | "tournament";

export interface Venue {
  id: string;
  name: string;
  city: string;
  state: string;
  country: string;
  timezone: string; // e.g. "America/Chicago"
  stadiumGuideLink?: string;
  metroIds: string[];
  note?: string;
  updatedAt?: Date | Timestamp | null;
  createdAt?: Date | Timestamp | null;
  updatedBy?: string | null;
  ticketing?: Ticketing;
}

export interface Metro {
  id: string;
  name: string;
  state?: string;
  country?: string;
  city?: string;
  extendedMetroIds?: string[];
}

export interface Team {
  id: string; // e.g., "chicagobulls-2024"
  name: string;
  abbreviation: string;
  sport: Sport;
  league: League;
  venueId: string;
  preseasonVenueId?: string;
}

export interface Ticketing {
  officialTicketLink?: {
    url: string | null;
    name: string | null;
  };
  stubhubLink?: {
    url: string;
    pageId?: string; // this is the page id for the stubhub team page
  };
  ticketMasterLink?: {
    url: string;
    pageId?: string; // this is the page id for the ticketmaster team page
  };
  seatGeekLink?: {
    url: string;
    pageId?: string; // this is the page id for the seatgeek team page
  };
  gametimeLink?: {
    url: string;
    pageId?: string; // this is the page id for the gametime team page
  };
  vividSeatsLink?: {
    url: string;
    pageId?: string; // this is the page id for the vivid seats team page
  };
  tickPickLink?: {
    url: string;
    pageId?: string; // this is the page id for the tick pick team page
  };
}

export interface Concert {
  id: string; // artist-venue-YYYYMMDD-HHMM
  artist: string;
  supportingActs?: string[];
  startDate: any;
  startTime: string;
  endDate?: any;
  endTime?: string;
  venueId: string;
  type?: ConcertType;
  ticketing?: Ticketing;
  tourName?: string;
  locked?: boolean;
  genre?: ConcertGenre[];
}

export type ConcertType =
  | "regular"
  | "festival"
  | "benefit"
  | "residency"
  | "other";

export type ConcertGenre =
  | "rock"
  | "pop"
  | "hip-hop"
  | "country"
  | "electronic"
  | "classical"
  | "jazz"
  | "reggae"
  | "blues"
  | "folk"
  | "punk"
  | "soul"
  | "funk"
  | "disco"
  | "alternative"
  | "latin"
  | "r&b"
  | "other";

export interface StaticTeam {
  id: string;
  name: string;
  abbreviation: string;
  sport: Sport;
  league: League;
  venue: Venue;
  metros: Metro[];
  extendedMetros?: Metro[];
  preseasonVenue?: Venue;
  ticketing?: Ticketing;
}
