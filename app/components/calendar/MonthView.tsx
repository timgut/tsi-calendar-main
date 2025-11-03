/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo, useEffect, useRef } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isToday,
  addMonths,
} from "date-fns";
import { cn } from "@/lib/utils";
import { EventCard } from "../ui/EventCard";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  List,
  ChevronDown,
} from "lucide-react";
import { Event, Venue } from "@/utils/types";
import { EventModal } from "./EventModal";
import { Select } from "../ui/Select";
import { ListView } from "./list-view/ListView";
import Link from "next/link";

interface MonthViewProps {
  events: Event[];
  className?: string;
  currentDate?: Date;
  onMonthChange?: (month: number, year: number) => void;
  calendarType?: "team" | "metro" | "venue";
  view: "month" | "list";
  setView: (view: "month" | "list") => void;
  filterOptions?: {
    sports?: { label: string; value: string }[];
    leagues?: { label: string; value: string }[];
    teams?: { label: string; value: string }[];
    venues?: { label: string; value: string }[];
    types?: { label: string; value: string }[];
    startTimes?: { label: string; value: string }[];
    homeOrAway?: { label: string; value: string }[];
  };
  homeTeamPrimaryVenue?: Venue;
  handleShowExtendedMetros?: () => void;
  showExtendedMetros?: boolean;
  extendedMetroIds?: string[];
  extendedMetroNames?: string[];
  venueMetroId?: string;
}

export function MonthView({
  events: initialEvents,
  className,
  calendarType = "team",
  currentDate,
  onMonthChange,
  homeTeamPrimaryVenue,
  filterOptions = {
    sports: [],
    leagues: [],
    teams: [],
    venues: [],
    types: [],
    startTimes: [
      { label: "Before 5 PM", value: "before5pm" },
      { label: "5 PM and later", value: "after5pm" },
    ],
    homeOrAway: [
      { label: "Home Games", value: "home" },
      { label: "Away Games", value: "away" },
      { label: "Neutral Site", value: "neutral" },
    ],
  },
  handleShowExtendedMetros,
  showExtendedMetros = false,
  extendedMetroIds = [],
  extendedMetroNames = [],
  venueMetroId,
  view,
  setView,
}: MonthViewProps) {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [starredEvents, setStarredEvents] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    sports: [] as string[],
    leagues: [] as string[],
    teams: [] as string[],
    venues: [] as string[],
    types: [] as string[],
    homeOrAway: [] as string[],
    startTimes: [] as string[],
    showExtendedMetros: false,
  });

  // Add state to track venue options
  const [venueOptions, setVenueOptions] = useState<
    { label: string; value: string }[]
  >([]);

  // Add a forceUpdate counter
  const [forceUpdateCounter, setForceUpdateCounter] = useState(0);

  // Add venue count to track for debugging
  const [venueCount, setVenueCount] = useState(0);

  // Track month dropdown state
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const monthDropdownRef = useRef<HTMLDivElement>(null);

  // Close the month dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        monthDropdownRef.current &&
        !monthDropdownRef.current.contains(event.target as Node)
      ) {
        setShowMonthDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Generate months for the dropdown
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Handle month selection
  const handleMonthSelect = (monthIndex: number) => {
    if (!currentDate) return;
    const newDate = new Date(currentDate);
    newDate.setMonth(monthIndex);
    onMonthChange?.(newDate.getMonth() + 1, newDate.getFullYear());
    setShowMonthDropdown(false);
  };

  // Reset venue filters when showExtendedMetros changes
  useEffect(() => {
    // Reset venue filters when toggling - this prevents a filter from applying to a venue
    // that no longer exists in the current view
    setFilters((prev) => ({
      ...prev,
      venues: [], // Reset venues filter when extended metros are toggled
    }));

    // Force a re-render of the Select by bumping the counter
    setForceUpdateCounter((prev) => prev + 1);
  }, [showExtendedMetros]);

  // Update venueOptions when filterOptions.venues changes
  useEffect(() => {
    if (filterOptions?.venues) {
      const venues = filterOptions.venues;

      setVenueOptions(venues);
      setVenueCount(venues.length);
    }
  }, [filterOptions?.venues]);

  const handleStarEvent = (eventId: string) => {
    setStarredEvents((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  };

  const isDateInRange = (dateString: string) => {
    // Parse the YYYY-MM-DD format directly without time component
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    const baseMonth = currentDate?.getMonth() || new Date().getMonth();
    const baseYear = currentDate?.getFullYear() || new Date().getFullYear();

    const nextMonth = baseMonth === 11 ? 0 : baseMonth + 1;
    const nextYear = baseMonth === 11 ? baseYear + 1 : baseYear;

    // Create start of current month and start of next-next month for comparison
    const monthStart = new Date(baseYear, baseMonth, 1);
    const nextNextMonthStart = new Date(
      nextMonth === 11 ? nextYear + 1 : nextYear,
      nextMonth === 11 ? 0 : nextMonth + 1,
      1
    );

    return date >= monthStart && date < nextNextMonthStart;
  };

  // Filter events based on selected filters
  const filteredEvents = useMemo(() => {
    return initialEvents.filter((event) => {
      // First filter by date range
      if (!isDateInRange(event.startDate)) {
        return false;
      }

      const matchesSport = () => {
        if (filters.sports.length === 0) return true;

        const sportFilters = filters.sports.flatMap((filter) =>
          filter.split(",").map((f) => f.trim())
        );
        return sportFilters.some((filter) => filter === event.sport);
      };

      const matchesLeague = () => {
        if (filters.leagues.length === 0) return true;

        const leagueFilters = filters.leagues.flatMap((filter) =>
          filter.split(",").map((f) => f.trim())
        );
        return leagueFilters.some((filter) => filter === event.league);
      };

      const matchesType = () => {
        if (filters.types.length === 0) return true;

        const typeFilters = filters.types.flatMap((filter) =>
          filter.split(",").map((f) => f.trim())
        );
        return typeFilters.some((filter) => filter === event.type);
      };

      const matchesVenue = () => {
        if (filters.venues.length === 0) return true;

        const venueFilters = filters.venues.flatMap((filter) =>
          filter.split(",").map((f) => f.trim())
        );
        return venueFilters.some((filter) => filter === event.venue?.id);
      };

      // Handle time filtering
      const matchesTime = () => {
        if (filters.startTimes.length === 0) return true;

        // If no timestamp or TBD, show the event
        if (!event.startTime || event.startTime === "TBD") {
          return true;
        }

        try {
          // Parse 12-hour format time (e.g., "01:05 PM")
          const [time, period] = event.startTime.split(" ");
          const [hours, minutes] = time.split(":");
          let hour = parseInt(hours, 10);

          // Convert to 24-hour format
          if (period === "PM" && hour !== 12) {
            hour += 12;
          } else if (period === "AM" && hour === 12) {
            hour = 0;
          }

          const eventTime = new Date(1970, 0, 1, hour, parseInt(minutes, 10));
          const fivePM = new Date(1970, 0, 1, 17, 0);

          // Split any comma-separated values
          const timeFilters = filters.startTimes.flatMap((filter) =>
            filter.split(",").map((f) => f.trim())
          );

          return timeFilters.some((timeFilter) => {
            const filter = timeFilter.toLowerCase().replace(/\s+/g, "");
            if (filter === "before5pm") {
              const isBefore = eventTime < fivePM;
              return isBefore;
            } else if (filter === "after5pm") {
              const isAfter = eventTime >= fivePM;
              return isAfter;
            } else if (filter === "all") {
              return true;
            }
            return false;
          });
        } catch (error) {
          console.error(
            "Error parsing time for event:",
            event.id,
            "startTime:",
            event.startTime,
            "Error:",
            error
          );
          return true; // Show event if we can't parse the time
        }
      };

      // Handle home/away filtering for team calendars
      const matchesHomeAway = () => {
        if (filters.homeOrAway.length === 0) return true;
        if (calendarType !== "team") return true;

        // Split any comma-separated values and flatten the array
        const homeAwayFilters = filters.homeOrAway.flatMap((filter) =>
          filter.split(",").map((f) => f.trim())
        );

        return homeAwayFilters.some((filter) => {
          if (filter === "home" && event.homeOrAway === "home") return true;
          if (filter === "away" && event.homeOrAway === "away") return true;
          if (filter === "neutral" && event.isNeutralSite) return true;
          return false;
        });
      };

      return (
        matchesSport() &&
        matchesLeague() &&
        matchesType() &&
        matchesVenue() &&
        matchesTime() &&
        matchesHomeAway()
      );
    });
  }, [initialEvents, filters, calendarType, currentDate]);

  const getGridColumns = () => {
    switch (calendarType) {
      case "team":
        return "grid-cols-1 sm:grid-cols-2 md:grid-cols-4";
      case "metro":
        return "grid-cols-1 sm:grid-cols-2 md:grid-cols-5";
      case "venue":
        return "grid-cols-1 sm:grid-cols-2 md:grid-cols-4";
      default:
        return "grid-cols-1 sm:grid-cols-2 md:grid-cols-4";
    }
  };

  const isSameDate = (date1: string | Date, date2: Date) => {
    // If date1 is a string (from our API), convert it to YYYY-MM-DD for comparison
    const d1 = typeof date1 === "string" ? date1 : format(date1, "yyyy-MM-dd");
    const d2 = format(date2, "yyyy-MM-dd");
    return d1 === d2;
  };

  const generateCalendar = (baseDate: Date) => {
    const monthStart = startOfMonth(baseDate);
    const monthEnd = endOfMonth(monthStart);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);

    const allDays = eachDayOfInterval({
      start: calendarStart,
      end: calendarEnd,
    });
    const weeks: any[] = [];
    let currentWeek: any[] = [];

    allDays.forEach((date) => {
      // Only show events if the date is in the current month
      const dayEvents = isSameMonth(date, monthStart)
        ? filteredEvents.filter((event) => isSameDate(event.startDate, date))
        : [];

      currentWeek.push({
        date,
        events: dayEvents,
        isCurrentMonth: isSameMonth(date, monthStart),
        isToday: isToday(date),
      });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    });

    return { weeks, monthDate: monthStart };
  };

  const currentMonthCalendar = useMemo(() => {
    return generateCalendar(currentDate || new Date());
  }, [currentDate, filteredEvents]);

  const nextMonthCalendar = useMemo(() => {
    const nextMonthDate = addMonths(currentDate || new Date(), 1);
    return generateCalendar(nextMonthDate);
  }, [currentDate, filteredEvents]);

  const handleFilterChange = (
    key: keyof typeof filters,
    values: string[] | boolean | string
  ) => {
    setFilters((prev) => {
      // Handle array values (from multi-select)
      if (Array.isArray(values)) {
        return {
          ...prev,
          [key]: values,
        };
      }

      // Handle boolean (for showExtendedMetros)
      if (key === "showExtendedMetros" && typeof values === "boolean") {
        return {
          ...prev,
          showExtendedMetros: values,
        };
      }

      // Handle string values
      if (typeof values === "string") {
        return {
          ...prev,
          [key]: values
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean),
        };
      }

      return prev;
    });
  };

  const CalendarGrid = ({ calendar }: { calendar: any }) => (
    <div className="border-2 border-gray-600 rounded-lg overflow-hidden">
      {/* Day headers - Hide on mobile, show abbreviated on small screens */}
      <div className="hidden sm:grid grid-cols-7 bg-gray-50 border-b-2 border-gray-600">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div
            key={day}
            className="py-2 text-center font-medium text-gray-500 text-xs sm:text-sm md:text-base"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Mobile day headers - Show only on mobile */}
      <div className="grid grid-cols-7 bg-gray-50 border-b-2 border-gray-600 sm:hidden">
        {[
          { key: "sun", label: "S" },
          { key: "mon", label: "M" },
          { key: "tue", label: "T" },
          { key: "wed", label: "W" },
          { key: "thu", label: "T" },
          { key: "fri", label: "F" },
          { key: "sat", label: "S" },
        ].map((day) => (
          <div
            key={day.key}
            className="py-1.5 text-center font-medium text-gray-500 text-xs"
          >
            {day.label}
          </div>
        ))}
      </div>

      <div className="bg-white">
        {calendar.weeks.map((week: any, weekIndex: number) => (
          <div
            key={weekIndex}
            className="grid grid-cols-7 border-b-2 border-gray-600 last:border-b-0"
          >
            {week.map((day: any, dayIndex: number) => (
              <div
                key={dayIndex}
                className={cn(
                  "min-h-[120px] sm:min-h-[150px] md:min-h-[200px]",
                  "p-1 sm:p-2 md:p-3 border-r-2 border-gray-600 last:border-r-0",
                  !day.isCurrentMonth && "bg-gray-50",
                  day.isToday && "bg-blue-50/50"
                )}
              >
                <div className="flex items-center justify-between mb-1 sm:mb-2">
                  <span
                    className={cn(
                      "inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 rounded-full text-xs sm:text-sm md:text-base",
                      day.isToday && "bg-primary text-white"
                    )}
                  >
                    {format(day.date, "d")}
                  </span>
                </div>

                <div className="space-y-1 sm:space-y-2">
                  {day.events
                    .sort((a: Event, b: Event) => {
                      // Handle TBD or missing times
                      if (!a.startTime || a.startTime === "TBD") return 1;
                      if (!b.startTime || b.startTime === "TBD") return -1;

                      // Parse times into comparable format
                      const [aTime, aPeriod] = a.startTime.split(" ");
                      const [bTime, bPeriod] = b.startTime.split(" ");
                      const [aHours, aMinutes] = aTime.split(":");
                      const [bHours, bMinutes] = bTime.split(":");

                      // Convert to 24-hour format
                      let aHour = parseInt(aHours, 10);
                      let bHour = parseInt(bHours, 10);

                      if (aPeriod === "PM" && aHour !== 12) aHour += 12;
                      if (aPeriod === "AM" && aHour === 12) aHour = 0;
                      if (bPeriod === "PM" && bHour !== 12) bHour += 12;
                      if (bPeriod === "AM" && bHour === 12) bHour = 0;

                      // Compare times
                      if (aHour !== bHour) return aHour - bHour;
                      return parseInt(aMinutes, 10) - parseInt(bMinutes, 10);
                    })
                    .map((event: Event) => (
                      <EventCard
                        key={event.id}
                        event={event}
                        onClick={() => setSelectedEvent(event)}
                        className="h-[70px] sm:h-[80px] md:h-[170px]"
                        calendarType={calendarType}
                        isStarred={starredEvents.includes(event.id)}
                        onStar={handleStarEvent}
                      />
                    ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className={cn("w-full", className)}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 sm:mb-8">
        {/* Left Side Buttons - Conditional based on calendar type */}
        <div className="flex items-center gap-2">
          {calendarType === "metro" && (
            <div className="flex items-left flex-col  gap-2">
              <button
                onClick={handleShowExtendedMetros}
                className={cn(
                  "px-4 py-2 rounded-md flex items-center gap-2 text-sm sm:text-base transition-colors",
                  showExtendedMetros
                    ? "bg-primary text-white"
                    : "bg-gray-100 hover:bg-gray-200"
                )}
              >
                {showExtendedMetros
                  ? "Hide Extended Metros"
                  : "Show Extended Metros"}
              </button>
              {extendedMetroNames.length > 0 && (
                <span className="text-xs italic text-gray-500 font-light">
                  {extendedMetroNames
                    ? Array.isArray(extendedMetroNames)
                      ? extendedMetroNames.join(", ")
                      : extendedMetroNames
                    : "No extended metros"}
                </span>
              )}
            </div>
          )}
          {calendarType === "venue" && (
            <Link
              href={`/metros/${
                initialEvents[0]?.venue?.metroIds[0] || venueMetroId
              }`}
              className="px-4 py-2 bg-primary text-white rounded-md flex items-center gap-2 text-sm sm:text-base hover:bg-primary/90 transition-colors"
            >
              View Metro Calendar
            </Link>
          )}
          {calendarType === "team" && (
            <Link
              href={`/metros/${homeTeamPrimaryVenue?.metroIds[0]}`}
              className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors text-sm sm:text-base"
            >
              View Metro Calendar
            </Link>
          )}
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between sm:justify-center gap-2 sm:gap-4 order-first sm:order-none">
          <button
            onClick={() => {
              if (!currentDate) return;
              const newDate = new Date(currentDate);
              newDate.setMonth(newDate.getMonth() - 1);
              onMonthChange?.(newDate.getMonth() + 1, newDate.getFullYear());
            }}
            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div className="relative" ref={monthDropdownRef}>
            <button
              onClick={() => setShowMonthDropdown(!showMonthDropdown)}
              className="text-lg sm:text-xl md:text-2xl font-semibold min-w-[150px] text-center hover:text-primary transition-colors flex items-center justify-center gap-1"
            >
              {format(currentMonthCalendar.monthDate, "MMMM yyyy")}
              <ChevronDown
                size={16}
                className={cn(
                  "transition-transform duration-200",
                  showMonthDropdown && "transform rotate-180"
                )}
              />
            </button>

            {showMonthDropdown && (
              <div className="absolute z-20 w-48 mt-1 bg-white rounded-md border border-gray-200 shadow-lg overflow-hidden">
                <div className="grid grid-cols-1 gap-1 p-2">
                  {months.map((monthName, i) => {
                    const isCurrentMonth =
                      currentDate && currentDate.getMonth() === i;
                    return (
                      <button
                        key={monthName}
                        onClick={() => handleMonthSelect(i)}
                        className={cn(
                          "px-3 py-2 text-left rounded-md hover:bg-gray-50 transition-colors",
                          isCurrentMonth &&
                            "bg-blue-50 text-primary font-medium"
                        )}
                      >
                        {monthName}{" "}
                        {currentDate
                          ? currentDate.getFullYear()
                          : new Date().getFullYear()}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => {
              if (!currentDate) return;
              const newDate = new Date(currentDate);
              newDate.setMonth(newDate.getMonth() + 1);
              onMonthChange?.(newDate.getMonth() + 1, newDate.getFullYear());
            }}
            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* View Toggle */}
        <div className="flex gap-2 justify-end">
          <button
            onClick={() => setView("month")}
            className={cn(
              "px-4 sm:px-6 py-2 rounded-md flex items-center gap-2 text-sm sm:text-base",
              view === "month"
                ? "bg-primary text-white"
                : "bg-gray-100 hover:bg-gray-200"
            )}
          >
            Calendar
            <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={() => setView("list")}
            className={cn(
              "px-4 sm:px-6 py-2 rounded-md flex items-center gap-2 text-sm sm:text-base",
              view === "list"
                ? "bg-primary text-white"
                : "bg-gray-100 hover:bg-gray-200"
            )}
          >
            List
            <List className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div
        className={`grid ${getGridColumns()} w-full gap-2 sm:gap-4 mb-4 sm:mb-8`}
      >
        {filterOptions.sports && (
          <Select
            options={filterOptions.sports}
            value={filters.sports}
            onChange={(value) => {
              if (!value) {
                handleFilterChange("sports", []);
                return;
              }
              handleFilterChange(
                "sports",
                Array.isArray(value) ? value : [value]
              );
            }}
            placeholder="All Sports"
            isMulti
            className="text-sm sm:text-base"
          />
        )}
        {filterOptions.leagues && (
          <Select
            options={filterOptions.leagues}
            value={filters.leagues}
            onChange={(value) => {
              if (!value) {
                handleFilterChange("leagues", []);
                return;
              }
              handleFilterChange(
                "leagues",
                Array.isArray(value) ? value : [value]
              );
            }}
            placeholder="All Leagues"
            isMulti
            className="text-sm sm:text-base"
          />
        )}
        {filterOptions.venues && (
          <Select
            key={`venues-${venueCount}-${forceUpdateCounter}-${
              showExtendedMetros ? "extended" : "primary"
            }`}
            options={venueOptions}
            value={filters.venues}
            onChange={(value) => {
              if (!value) {
                handleFilterChange("venues", []);
                return;
              }

              handleFilterChange(
                "venues",
                Array.isArray(value) ? value : [value]
              );
            }}
            placeholder="All Venues"
            isMulti
            className="text-sm sm:text-base"
          />
        )}
        {filterOptions.types && (
          <Select
            options={filterOptions.types}
            value={filters.types}
            onChange={(value) => {
              if (!value) {
                handleFilterChange("types", []);
                return;
              }
              handleFilterChange(
                "types",
                Array.isArray(value) ? value : [value]
              );
            }}
            placeholder="All Types"
            isMulti
            className="text-sm sm:text-base"
          />
        )}
        {filterOptions.homeOrAway && (
          <Select
            options={filterOptions.homeOrAway}
            value={filters.homeOrAway}
            onChange={(value) => {
              if (!value) {
                handleFilterChange("homeOrAway", []);
                return;
              }
              handleFilterChange(
                "homeOrAway",
                Array.isArray(value) ? value : [value]
              );
            }}
            placeholder="Home/Away"
            isMulti
            className="text-sm sm:text-base"
          />
        )}
        {filterOptions.startTimes && (
          <Select
            options={filterOptions.startTimes}
            value={filters.startTimes}
            onChange={(value) => {
              // When all filters are unchecked, value will be null
              if (!value) {
                handleFilterChange("startTimes", []);
                return;
              }
              // Handle both array and string values
              const values = Array.isArray(value) ? value : [value];
              // Map each value to its corresponding option value
              const selectedValues = values
                .map((v) => {
                  const option = filterOptions.startTimes?.find(
                    (opt) => opt.label === v || opt.value === v
                  );
                  return option?.value || v;
                })
                .filter(Boolean); // Remove any empty values
              handleFilterChange("startTimes", selectedValues);
            }}
            placeholder="Start Time"
            isMulti
            className="text-sm sm:text-base"
          />
        )}
      </div>

      {view === "month" ? (
        <div className="space-y-6 sm:space-y-8">
          {/* Current Month Calendar */}
          <CalendarGrid calendar={currentMonthCalendar} />

          {/* Next Month Title */}
          <h2 className="text-lg sm:text-xl md:text-2xl font-semibold text-center mt-6 sm:mt-8">
            {format(nextMonthCalendar.monthDate, "MMMM yyyy")}
          </h2>

          {/* Next Month Calendar */}
          <CalendarGrid calendar={nextMonthCalendar} />

          {/* Month Navigation */}
          <div className="flex items-center justify-center gap-4 sm:gap-6 mt-6 sm:mt-8">
            <button
              onClick={() => {
                if (!currentDate) return;
                const newDate = new Date(currentDate);
                newDate.setMonth(newDate.getMonth() - 1);
                onMonthChange?.(newDate.getMonth() + 1, newDate.getFullYear());
              }}
              className="flex items-center gap-1 p-2 hover:bg-gray-100 rounded-md"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-sm sm:text-base">Previous Month</span>
            </button>

            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex items-center gap-1 p-2 hover:bg-gray-100 rounded-md"
            >
              <span className="text-sm sm:text-base">Back to Top</span>
            </button>

            <button
              onClick={() => {
                if (!currentDate) return;
                const newDate = new Date(currentDate);
                newDate.setMonth(newDate.getMonth() + 2);
                onMonthChange?.(newDate.getMonth() + 1, newDate.getFullYear());
              }}
              className="flex items-center gap-1 p-2 hover:bg-gray-100 rounded-md"
            >
              <span className="text-sm sm:text-base">Next Month</span>
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      ) : (
        <div>
          <ListView
            events={filteredEvents}
            calendarType={calendarType}
            currentDate={currentDate}
            onMonthChange={onMonthChange}
          />

          <div className="flex items-center justify-center gap-4 sm:gap-6 mt-6 sm:mt-8">
            <button
              onClick={() => {
                if (!currentDate) return;
                const newDate = new Date(currentDate);
                newDate.setMonth(newDate.getMonth() - 1);
                onMonthChange?.(newDate.getMonth() + 1, newDate.getFullYear());
              }}
              className="flex items-center gap-1 p-2 hover:bg-gray-100 rounded-md"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-sm sm:text-base">Previous Month</span>
            </button>

            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex items-center gap-1 p-2 hover:bg-gray-100 rounded-md"
            >
              <span className="text-sm sm:text-base">Back to Top</span>
            </button>

            <button
              onClick={() => {
                if (!currentDate) return;
                const newDate = new Date(currentDate);
                newDate.setMonth(newDate.getMonth() + 1);
                onMonthChange?.(newDate.getMonth() + 1, newDate.getFullYear());
              }}
              className="flex items-center gap-1 p-2 hover:bg-gray-100 rounded-md"
            >
              <span className="text-sm sm:text-base">Next Month</span>
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Event Modal */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          isOpen={!!selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}
