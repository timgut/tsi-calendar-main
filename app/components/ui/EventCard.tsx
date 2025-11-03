"use client";

import Image from "next/image";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { MapPinIcon, Star } from "lucide-react";
import { Event } from "@/utils/types";
import { useMemo } from "react";

const CITY_ABBREVIATIONS: Record<string, string> = {
  "Los Angeles": "LA",
  "New York": "NY",
  "San Francisco": "SF",
  "San Diego": "SD",
  "Tampa Bay": "TB",
  "Kansas City": "KC",
  "San Antonio": "SA",
  "San Jose": "SJ",
  Milwaukee: "MIL",
  "St. Louis": "STL",
  Cleveland: "CLE",
  Charlotte: "CLT",
  Nashville: "NSH",
  Cincinnati: "CIN",
  Arizona: "ARI",
};

const splitTeamName = (team?: { name?: string; abbreviation?: string }) => {
  if (!team?.name) return { location: "", nickname: "" };

  // Handle special cases with multiple city words
  const nameParts = team.name.split(" ");
  let location = "";
  let nickname = "";

  // Check for known multi-word cities
  const multiWordCities = [
    "Los Angeles",
    "San Francisco",
    "San Diego",
    "Tampa Bay",
    "San Antonio",
    "San Jose",
    "St. Louis",
    "New York",
  ];

  for (const city of multiWordCities) {
    if (team.name.startsWith(city)) {
      location = city;
      nickname = team.name.slice(city.length).trim();
      return { location, nickname };
    }
  }

  // Default handling for other teams
  location = nameParts.slice(0, -1).join(" ");
  nickname = nameParts[nameParts.length - 1];

  return { location, nickname };
};

const getTeamDisplayName = (team?: {
  name?: string;
  abbreviation?: string;
}) => {
  if (!team?.name) return "";

  // If it's a two-word city name, try to abbreviate it
  const nameParts = team.name.split(" ");
  const cityName = nameParts.slice(0, -1).join(" "); // Everything but last word
  const teamName = nameParts[nameParts.length - 1]; // Last word

  const abbreviatedCity = CITY_ABBREVIATIONS[cityName];
  return abbreviatedCity ? `${abbreviatedCity} ${teamName}` : team.name;
};

export const EVENT_TYPES_IMAGES = {
  baseball: {
    bgImage: "/event-backgrounds/baseball-bg.jpeg",
    overlayColor: "bg-gradient-to-r from-baseball to-baseball/70",
    icon: "/icons/baseball.svg",
  },
  basketball: {
    bgImage: "/event-backgrounds/basketball-bg.jpeg",
    overlayColor: "bg-gradient-to-r from-basketball to-basketball/70",
    icon: "/icons/basketball.svg",
  },
  football: {
    bgImage: "/event-backgrounds/football-bg.jpeg",
    overlayColor: "bg-gradient-to-r from-football to-football/70",
    icon: "/icons/football.svg",
  },
  soccer: {
    bgImage: "/event-backgrounds/soccer-bg.jpeg",
    overlayColor: "bg-gradient-to-r from-soccer to-soccer/70",
    icon: "/icons/soccer.svg",
  },
  concert: {
    bgImage: "/event-backgrounds/concert-bg.jpeg",
    overlayColor: "bg-gradient-to-r from-concert to-concert/90",
    icon: "/icons/concert.svg",
  },
  f1: {
    bgImage: "/event-backgrounds/f1-bg.jpeg",
    overlayColor: "bg-gradient-to-r from-f1 to-f1/90",
    icon: "/icons/f1.svg",
  },
  nascar: {
    bgImage: "/event-backgrounds/nascar-bg.jpeg",
    overlayColor: "bg-gradient-to-r from-nascar to-nascar/90",
    icon: "/icons/nascar.svg",
  },
  tennis: {
    bgImage: "/event-backgrounds/tennis-bg.jpeg",
    overlayColor: "bg-gradient-to-r from-tennis to-tennis/90",
    icon: "/icons/tennis.svg",
  },
  hockey: {
    bgImage: "/event-backgrounds/ice-hockey-bg.jpg",
    overlayColor: "bg-gradient-to-r from-hockey to-hockey/40",
    icon: "/icons/hockey.svg",
  },
  golf: {
    bgImage: "/event-backgrounds/golf-bg.jpeg",
    overlayColor: "bg-gradient-to-r from-golf to-golf/80",
    icon: "/icons/golf.svg",
  },
  default: {
    bgImage: null,
    overlayColor: "default",
    icon: "/icons/default.svg",
  },
} as const;

export type EventType = keyof typeof EVENT_TYPES_IMAGES;

interface EventCardProps {
  event: Event;
  className?: string;
  onClick?: (event: Event) => void;
  calendarType?: "team" | "metro" | "venue";
  isStarred?: boolean;
  onStar?: (eventId: string) => void;
}

export function EventCard({
  event,
  className,
  onClick,
  calendarType,
  isStarred,
  onStar,
}: EventCardProps) {
  const eventType = event.eventType === "concert" ? "concert" : event.sport;
  const eventConfig =
    EVENT_TYPES_IMAGES[eventType as EventType] || EVENT_TYPES_IMAGES.default;

  const startTimeDate = useMemo(() => {
    if (!event.startTime) return null;
    if (event.startTime === "TBD") return "TBD";
    try {
      const [time, period] = event.startTime.split(" ");
      const [hours, minutes] = time.split(":");
      let hour = parseInt(hours, 10);

      if (period === "PM" && hour !== 12) {
        hour += 12;
      } else if (period === "AM" && hour === 12) {
        hour = 0;
      }

      return new Date(1970, 0, 1, hour, parseInt(minutes, 10));
    } catch {
      console.error("Invalid time format:", event.startTime);
      return null;
    }
  }, [event.startTime]);

  const getTimeZoneAbbreviation = () => {
    if (!event.venue?.timezone) return "";

    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZoneName: "short",
        timeZone: event.venue.timezone,
      });

      return formatter.format(new Date()).split(" ")[1];
    } catch (error) {
      console.error("Error getting timezone:", error);
      return "err";
    }
  };

  const getMobileTimeZone = (timezone?: string) => {
    if (!timezone) return "";

    // Map of common US timezone names to abbreviations
    const timezoneMap: Record<string, string> = {
      "America/Los_Angeles": "PT",
      "America/Denver": "MT",
      "America/Chicago": "CT",
      "America/New_York": "ET",
      "America/Phoenix": "MT", // Arizona
      "America/Anchorage": "AKT",
      "Pacific/Honolulu": "HT",
    };

    return timezoneMap[timezone] || "";
  };

  const handleStarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onStar?.(event.id);
  };

  const handleVenueLinkClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(event.stadiumGuideLink, "_blank");
  };

  const renderEventContent = () => {
    switch (event.eventType) {
      case "game":
        return (
          <>
            {/* Mobile View */}
            <div className="md:hidden flex flex-col text-center items-center justify-center w-full">
              <div className="text-[9px] font-bold leading-tight flex flex-col items-center justify-center">
                {event.awayTeam?.abbreviation || "TBD"}
                <span className="text-[7px] font-bold font-inter leading-none mb-1">
                  @
                </span>
                {event.homeTeam?.abbreviation || "TBD"}
              </div>
              {startTimeDate && (
                <div className="text-[5px] font-medium mb-0.5">
                  {format(startTimeDate, "h:mm a")}{" "}
                  {getMobileTimeZone(event.venue?.timezone)}
                </div>
              )}
            </div>

            {/* Desktop View */}
            <div className="hidden md:flex flex-col items-start">
              <div className="space-y-0">
                <div
                  className={`text-sm font-medium font-inter ${
                    event.awayTeam?.name && event.awayTeam?.name?.length > 12
                      ? "line-clamp-2"
                      : ""
                  } leading-none`}
                >
                  {event.awayTeam?.name || "TBD"}
                </div>
              </div>
              <span className="text-sm font-bold font-inter leading-none mb-[3px]">
                @
              </span>
              <div className="space-y-0">
                <div
                  className={`text-md font-bold font-inter ${
                    event.homeTeam?.name && event.homeTeam?.name?.length > 12
                      ? "line-clamp-2"
                      : ""
                  } leading-none`}
                >
                  {event.homeTeam?.name || "TBD"}
                </div>
              </div>
            </div>
          </>
        );

      case "concert":
        return (
          <>
            {/* Mobile View */}
            <div className="md:hidden flex flex-col text-center items-center justify-center w-full">
              <div className="text-[9px] text-center font-bold font-inter leading-tight line-clamp-3">
                {event.name}
              </div>
              {startTimeDate && (
                <div className="text-[5px] font-medium mb-0.5">
                  {format(startTimeDate, "h:mm a")}{" "}
                  {getMobileTimeZone(event.venue?.timezone)}
                </div>
              )}
            </div>

            {/* Desktop View */}
            <div className="hidden md:block text-sm font-bold font-inter leading-tight line-clamp-3">
              {event.name}
            </div>
          </>
        );

      case "general":
        return (
          <>
            {/* Mobile View */}
            <div className="md:hidden flex flex-col text-center items-center justify-center w-full">
              <div className="text-[9px] text-center font-bold font-inter leading-tight line-clamp-3">
                {event.name}
              </div>
              {startTimeDate && (
                <div className="text-[5px] font-medium mb-0.5">
                  {format(startTimeDate, "h:mm a")}{" "}
                  {getMobileTimeZone(event.venue?.timezone)}
                </div>
              )}
            </div>

            {/* Desktop View */}
            <div className="hidden md:block text-sm font-bold font-inter leading-tight line-clamp-3">
              {event.name}
            </div>
          </>
        );

      case "race":
      case "tournament":
      default:
        return (
          <>
            {/* Mobile View */}
            <div className="md:hidden flex flex-col text-center items-center justify-center w-full">
              <div className="text-[9px] text-center font-bold font-inter leading-tight line-clamp-3">
                {event.name}
              </div>

              {startTimeDate && (
                <div className="text-[5px] font-medium mb-0.5">
                  {format(startTimeDate, "h:mm a")}{" "}
                  {getMobileTimeZone(event.venue?.timezone)}
                </div>
              )}
            </div>

            {/* Desktop View */}
            <div className="hidden md:block text-sm font-bold font-inter leading-tight line-clamp-3">
              {event.name}
            </div>
          </>
        );
    }
  };

  return (
    <div
      onClick={() => onClick?.(event)}
      className={cn(
        "relative overflow-hidden rounded-lg",
        "w-full",
        "group cursor-pointer touch-manipulation",
        isStarred && "ring-4 ring-yellow-400",
        !isStarred &&
          calendarType === "team" &&
          event.homeOrAway === "away" &&
          "ring-2 ring-black",
        className
      )}
    >
      {eventConfig.bgImage && (
        <Image
          src={eventConfig.bgImage || "/event-backgrounds/default-bg.jpeg"}
          alt={eventType}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          priority
        />
      )}
      <div
        className={cn(
          "absolute inset-0",
          isStarred && "bg-yellow-300/90",
          !isStarred &&
            calendarType === "team" &&
            (event.homeOrAway === "home"
              ? eventConfig.bgImage
                ? eventConfig.overlayColor
                : "bg-black/90"
              : "bg-white/90"),
          !isStarred &&
            calendarType !== "team" &&
            (eventConfig.bgImage ? eventConfig.overlayColor : "bg-black/90")
        )}
      />

      <div
        className={cn(
          "absolute inset-0 p-1.5 sm:p-2 md:p-4 flex flex-col",
          isStarred
            ? "text-gray-900"
            : event.homeOrAway === "away" && calendarType === "team"
            ? "text-gray-900"
            : "text-white"
        )}
      >
        {/* Top row - Time and Star */}
        <div className="flex justify-between items-start mb-auto">
          <div className="hidden md:block text-[10px] font-semibold">
            {startTimeDate && (
              <span className="hidden md:inline">
                {format(startTimeDate, "h:mm a")} {getTimeZoneAbbreviation()}
              </span>
            )}
          </div>
          <Star
            onClick={handleStarClick}
            className={cn(
              "w-5 h-5 sm:w-4 sm:h-4 md:w-5 md:h-5 cursor-pointer transition-colors p-0.5 hidden md:block",
              isStarred
                ? "fill-yellow-400 stroke-yellow-600"
                : event.homeOrAway === "away" && calendarType === "team"
                ? "stroke-gray-900 hover:fill-yellow-400/50"
                : "stroke-white hover:fill-yellow-400/50"
            )}
          />
        </div>

        {/* Center content - Team names */}
        <div className="flex-1 flex items-center">{renderEventContent()}</div>

        {/* Bottom row - Venue */}
        <div className="mt-auto">
          <div className="hidden md:block">
            {event.stadiumGuideLink &&
            event.stadiumGuideLink !== "none provided yet" ? (
              <a
                onClick={handleVenueLinkClick}
                className={cn(
                  "text-[10px] sm:text-xs underline flex items-center gap-1",
                  "min-h-[20px]",
                  isStarred
                    ? "text-gray-900 hover:text-gray-600"
                    : event.homeOrAway === "away" && calendarType === "team"
                    ? "text-gray-900 hover:text-gray-600"
                    : "text-white hover:text-blue-200"
                )}
              >
                {event.venue?.name && (
                  <>
                    <MapPinIcon className="h-4 w-4 min-h-[16px] min-w-[16px] flex-shrink-0" />
                    <span className="line-clamp-1">{event.venue?.name}</span>
                  </>
                )}
              </a>
            ) : (
              <div
                className={cn(
                  "text-[10px] sm:text-xs flex items-center gap-1",
                  "min-h-[20px]",
                  isStarred
                    ? "text-gray-900/80"
                    : event.homeOrAway === "away" && calendarType === "team"
                    ? "text-gray-900/80"
                    : "text-white/80"
                )}
              >
                {event.venue?.name && (
                  <>
                    <MapPinIcon className="h-3 w-3 min-h-[12px] min-w-[12px] flex-shrink-0" />
                    <span className="line-clamp-1">{event.venue?.name}</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
