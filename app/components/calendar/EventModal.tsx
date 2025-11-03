"use client";

import { format } from "date-fns";
import { MapPinIcon, Ticket, X } from "lucide-react";
import { Modal } from "../ui";
import Image from "next/image";
import { Event } from "@/utils/types";

interface EventModalProps {
  event: Event;
  isOpen: boolean;
  onClose: () => void;
}

const formatTime = (timeString: string | null) => {
  if (!timeString) return null;
  if (timeString === "TBD") return "TBD";
  try {
    // Handle military time (e.g., "19:05")
    if (!timeString.includes(" ")) {
      const [hours, minutes] = timeString.split(":");
      const hour = parseInt(hours);
      const period = hour >= 12 ? "PM" : "AM";
      const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
      return `${displayHour}:${minutes} ${period}`;
    }
    // Already in correct format (e.g., "1:05 PM")
    return timeString;
  } catch (error) {
    console.error("Error parsing time:", error, timeString);
    return null;
  }
};

const formatEventDate = (dateString: string) => {
  // Create date from YYYY-MM-DD string without time component
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return format(date, "EEEE, MMMM d, yyyy");
};

export function EventModal({ event, isOpen, onClose }: EventModalProps) {
  const getEventType = (type: string) => {
    switch (type?.toLowerCase()) {
      case "regular":
        return "Regular Season";
      case "preseason":
        return "Preseason";
      case "postseason":
        return "Postseason";
      case "exhibition":
        return "Exhibition";
      case "all-star":
        return "All-Star Game";
      case "playoff":
        return "Playoff";
      case "tournament":
        return "Tournament";
      case "major":
        return "Major";
      case "championship":
        return "Championship";
      case "practice":
        return "Practice";
      case "qualifier":
        return "Qualifier";
      default:
        // Return the original type with first letter capitalized for unrecognized types
        return type ? type.charAt(0).toUpperCase() + type.slice(1) : "Event";
    }
  };

  const getTimeZoneAbbreviation = () => {
    const venueTimezone = event.venue?.timezone || "America/New_York";

    // Get timezone abbreviation
    const date = new Date();
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZoneName: "short",
      timeZone: venueTimezone,
    });

    return formatter.format(date).split(" ")[1];
  };

  //we need to display Premier League for the league PREMIER
  const displayLeagueName = (league: string) => {
    switch (league) {
      case "PREMIER":
        return "Premier League";
      default:
        return league;
    }
  };

  const renderEventContent = () => {
    switch (event.eventType) {
      case "game":
        return (
          <>
            <div className="inline-block px-3 py-1 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-600 mb-2">
              {event.league
                ? `${displayLeagueName(event.league)} • ${getEventType(
                    event.type
                  )}`
                : getEventType(event.type)}
            </div>
            <h2 className="text-xl font-semibold mb-2">
              {event.awayTeam?.name} @ {event.homeTeam?.name}
            </h2>
          </>
        );

      case "concert":
        return (
          <>
            <div className="inline-block px-3 py-1 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-600 mb-2">
              Concert{" "}
              {event.genre &&
                `| ${
                  Array.isArray(event.genre)
                    ? event.genre.join(", ").toUpperCase().replace(",", " | ")
                    : event.genre
                }`}
            </div>
            <h2 className="text-xl font-semibold mb-2">{event.name}</h2>
            {event.tourName && (
              <div className="text-gray-600 mb-2">{event.tourName}</div>
            )}
            {event.supportingActs &&
              Array.isArray(event.supportingActs) &&
              event.supportingActs.length > 0 && (
                <div className="text-sm text-gray-500 mb-2">
                  Supporting Acts: {event.supportingActs.join(", ")}
                </div>
              )}
          </>
        );

      case "race":
        return (
          <>
            <div className="inline-block px-3 py-1 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-600 mb-2">
              {event.league && event.league !== "other"
                ? `${event.league} • ${event.series || "Race"}`
                : event.series || "Race"}
            </div>
            <h2 className="text-xl font-semibold mb-2">{event.name}</h2>
          </>
        );

      case "tournament":
        return (
          <>
            <div className="inline-block px-3 py-1 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-600 mb-2">
              {event.league ? `${event.league} • Tournament` : "Tournament"}
            </div>
            <h2 className="text-xl font-semibold mb-2">{event.name}</h2>
          </>
        );

      case "general":
        return (
          <>
            <div className="inline-block px-3 py-1 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-600 mb-2">
              General Event
            </div>
            <h2 className="text-xl font-semibold mb-2">{event.name}</h2>
          </>
        );

      default:
        return <h2 className="text-xl font-semibold mb-2">{event.name}</h2>;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="relative p-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-50"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Background Logo */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Image
            src="/logo.webp"
            alt="The Stadium Insiders Logo"
            width={300}
            height={300}
            className="opacity-5"
          />
        </div>

        {/* Content */}
        <div className="relative">
          {renderEventContent()}

          {/* Date & Time */}
          <div className="font-bold text-lg mb-4">
            {formatEventDate(
              new Date(event.startDate).toISOString().split("T")[0]
            )}{" "}
            • {formatTime(event.startTime)} {getTimeZoneAbbreviation()}
          </div>

          {/* Venue & Location */}
          <div className="flex items-center gap-2 text-gray-700 mb-6">
            <MapPinIcon className="w-5 h-5" />
            <span>
              {event.venue?.name}
              <span className="text-gray-500 ml-1">
                ({event.venue?.city}
                {event.venue?.state ? `, ${event.venue?.state}` : ""})
              </span>
            </span>
          </div>

          {/* Stadium Guide Button */}
          {event.stadiumGuideLink &&
            event.stadiumGuideLink !== "in the works" &&
            event.stadiumGuideLink !== "coming soon" &&
            event.stadiumGuideLink !== "none provided yet" && (
              <a
                href={event.stadiumGuideLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-lg font-semibold mb-6"
              >
                {event.venue?.name} Stadium Guide
              </a>
            )}

          {/* Promotions */}
          {event.promotion && (
            <div className="mb-6">
              <h3 className="font-semibold text-lg mb-2">Promotions</h3>
              <div className="flex items-center gap-2">
                {event.promotion.image && (
                  <Image
                    src={event.promotion.image}
                    alt={event.promotion.name}
                    width={30}
                    height={30}
                    className="object-contain"
                  />
                )}
                {event.promotion.link && (
                  <a
                    href={event.promotion.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-blue-600 hover:underline"
                  >
                    {event.promotion.name}
                  </a>
                )}
                {!event.promotion.link && (
                  <p className="text-gray-500 text-sm">
                    {event.promotion.name}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Official Ticketing */}
          {event.ticketing?.officialTicketLink?.url && (
            <div className="mb-6">
              <h3 className="font-semibold text-lg mb-2">Official Ticketing</h3>
              <a
                href={event.ticketing.officialTicketLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Ticket className="w-5 h-5" />
                {event.ticketing.officialTicketLink.name}
              </a>
            </div>
          )}

          {/* Verified Resale */}
          <div>
            <h3 className="font-semibold text-lg mb-3">TSI Verified Resale</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {[
                {
                  name: "TickPick",
                  url:
                    event.ticketing?.tickPickLink?.url ||
                    "https://www.tickpick.com",
                },
                {
                  name: "Gametime",
                  url:
                    event.ticketing?.gametimeLink?.url ||
                    "https://www.gametime.co",
                },
                {
                  name: "VividSeats",
                  url:
                    event.ticketing?.vividSeatsLink?.url ||
                    "https://www.vividseats.com",
                },
                {
                  name: "SeatGeek",
                  url:
                    event.ticketing?.seatGeekLink?.url ||
                    "https://www.seatgeek.com",
                },
                {
                  name: "StubHub",
                  url:
                    event.ticketing?.stubhubLink?.url ||
                    "https://www.stubhub.com",
                },
                {
                  name: "Ticketmaster",
                  url:
                    event.ticketing?.ticketMasterLink?.url ||
                    "https://www.ticketmaster.com",
                },
              ].map(
                (reseller) =>
                  reseller.url &&
                  reseller.name.toLowerCase() !==
                    event.ticketing?.officialTicketLink?.name?.toLowerCase() && (
                    <a
                      key={reseller.name}
                      href={reseller.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex justify-center"
                    >
                      <Image
                        src={`/ticket-logos/${reseller.name.toLowerCase()}.svg`}
                        alt={reseller.name}
                        width={80}
                        height={30}
                        className="object-contain"
                      />
                    </a>
                  )
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
