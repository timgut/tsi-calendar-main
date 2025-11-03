import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Event } from "@/utils/types";
import { Button } from "@/app/components/ui/Button";
import { MapPin } from "lucide-react";
import Link from "next/link";
import { formatEventTime } from "@/utils/dateUtils";

interface ListCardProps {
  event: Event;
  calendarType?: "team" | "metro" | "venue";
  className?: string;
  onClick?: () => void;
}

export function ListCard({
  event,
  calendarType = "team",
  className,
  onClick,
}: ListCardProps) {
  const isPastEvent = new Date() > event.startDate;

  const stateToAbbreviation = {
    Pennsylvania: "PA",
    "New York": "NY",
    California: "CA",
    Texas: "TX",
    Florida: "FL",
    Illinois: "IL",
    Michigan: "MI",
    Ohio: "OH",
    Virginia: "VA",
    Washington: "WA",
    "West Virginia": "WV",
    Wisconsin: "WI",
    "New Jersey": "NJ",
    Massachusetts: "MA",
    Indiana: "IN",
    "North Carolina": "NC",
    "South Carolina": "SC",
    "North Dakota": "ND",
    "South Dakota": "SD",
    "New Mexico": "NM",
    Arizona: "AZ",
    Colorado: "CO",
    Connecticut: "CT",
    Delaware: "DE",
    "District of Columbia": "DC",
    Georgia: "GA",
    Hawaii: "HI",
    Iowa: "IA",
    Kansas: "KS",
    Kentucky: "KY",
    Louisiana: "LA",
    Maine: "ME",
    Maryland: "MD",
    Minnesota: "MN",
    Mississippi: "MS",
    Missouri: "MO",
    Montana: "MT",
    Nebraska: "NE",
    Nevada: "NV",
    "New Hampshire": "NH",
    Oklahoma: "OK",
    Oregon: "OR",
    "Rhode Island": "RI",
    Tennessee: "TN",
    Utah: "UT",
    Vermont: "VT",
    Wyoming: "WY",
  };
  // convert event's state to abbreviation, taking into account the proper abbrevations for all state should be 2 letters but like Pennsylvania is PA not PE we need to map the state to the proper abbreviation
  const stateAbbreviation = event.venue?.state
    ? stateToAbbreviation[event.venue.state as keyof typeof stateToAbbreviation]
    : null;

  const renderEventInfo = () => {
    return (
      <div className="flex flex-col">
        <span className="text-sm text-gray-600">{event.name}</span>
      </div>
    );
  };

  const formatEventDate = (dateString: string) => {
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return format(date, "EEEE, MMMM d");
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "grid items-center px-4 py-3 hover:bg-gray-50 hover:cursor-pointer transition-colors",
        // Mobile first grid layout
        "grid-cols-3 gap-2",
        // Tablet and up layout
        "md:gap-4",
        calendarType === "metro" ? "md:grid-cols-6" : "md:grid-cols-7",
        className
      )}
    >
      {/* Mobile View: Combined Date & Time */}
      <div className="md:hidden flex flex-col text-sm">
        <span className="font-medium">{formatEventDate(event.startDate)}</span>
        <span className="text-gray-600">
          {formatEventTime(
            event.startTime,
            event.venue?.timezone || "America/New_York"
          )}
        </span>
      </div>

      {/* Mobile View: Event Name */}
      <div className="md:hidden text-sm font-medium">{event.name}</div>

      {/* Mobile View: Venue with City */}
      <div className="md:hidden flex flex-col text-sm">
        <span className="text-gray-600 line-clamp-1">{event.venue?.name}</span>
        <span className="text-gray-500 text-xs">{event.venue?.city}</span>
      </div>

      {/* Desktop View */}
      {calendarType !== "metro" && (
        <div className="hidden md:block text-sm">
          {formatEventDate(event.startDate)}
        </div>
      )}

      <div className="hidden md:block text-sm">
        {formatEventTime(
          event.startTime,
          event.venue?.timezone || "America/New_York"
        )}
      </div>

      <div className="hidden md:block col-span-2">{renderEventInfo()}</div>

      <Link
        target="_blank"
        href={
          event.venue?.stadiumGuideLink || "https://www.thestadiuminsiders.com"
        }
        className={cn(
          "hidden md:block text-sm",
          event.venue?.stadiumGuideLink
            ? "text-blue-500 underline"
            : "text-gray-600 hover:text-blue-500 hover:underline"
        )}
      >
        {event.venue?.name}
      </Link>

      <div className="hidden md:flex items-center gap-1 text-sm text-gray-600">
        <MapPin className="w-4 h-4" />
        <div className="flex">
          <span>{event.venue?.city}</span>
          {event.venue?.state && stateAbbreviation && (
            <span>, {stateAbbreviation}</span>
          )}
        </div>
      </div>

      <div className="hidden md:block justify-self-end">
        {!isPastEvent && (
          <Button onClick={onClick} variant="outline" size="sm">
            Check Tickets
          </Button>
        )}
      </div>
    </div>
  );
}
