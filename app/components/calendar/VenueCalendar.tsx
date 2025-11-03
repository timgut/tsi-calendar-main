"use client";

import { useEffect, useRef, useState } from "react";
import { Event, Team } from "@/utils/types";
import { MonthView } from "./MonthView";
import { CalendarBanner } from "../ui";
import { CalendarInputs } from "./CalendarInputs";
import { EventModal } from "./EventModal";
import { CalendarError } from "../errors/CalendarError";

interface VenueCalendarProps {
  initialVenue?: {
    id: string;
    name: string;
    metroIds: string[];
  };
  venueMetroId?: string;
}

export function VenueCalendar({ initialVenue, venueMetroId }: VenueCalendarProps) {
  const savedDate = localStorage.getItem("calendarDate");
  const initialDate = savedDate ? new Date(savedDate) : new Date();
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState(initialDate);
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
  const [nextMonth, setNextMonth] = useState(currentMonth + 1);
  const savedView = localStorage.getItem("calendarView") || "month";
  const [view, setView] = useState<"month" | "list">(
    savedView as "month" | "list"
  );

  // Add ref for calendar container
  const calendarRef = useRef<HTMLDivElement>(null);

  // Get current and next month
  const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear;

  const handleMonthChange = (month: number, year: number) => {
    const newDate = new Date(year, month - 1);
    setCurrentDate(newDate);
    setCurrentMonth(month);
    setCurrentYear(year);
    localStorage.setItem("calendarDate", newDate.toISOString());

    // Improved scroll behavior - works on mobile and desktop
    setTimeout(() => {
      if (calendarRef.current) {
        const yOffset = -20; // 20px margin above the calendar
        const y = calendarRef.current.getBoundingClientRect().top + window.scrollY + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 100); // Small delay to ensure DOM has updated

    // Handle year rollover for next month
    if (month === 12) {
      setNextMonth(1);
    } else {
      setNextMonth(month + 1);
    }
  };

  const handleViewChange = (newView: "month" | "list") => {
    setView(newView);
    localStorage.setItem("calendarView", newView);
  };

  useEffect(() => {
    const fetchVenueData = async () => {
      if (!initialVenue?.id) return;

      setIsLoading(true);
      try {
        // Calculate all months needed
        const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
        const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
        const nextNextMonth = nextMonth === 12 ? 1 : nextMonth + 1;
        const nextNextYear = nextMonth === 12 ? nextYear + 1 : nextYear;

        // Fetch all four months
        const responses = await Promise.all([
          fetch(
            `/api/events/by-venue?venueId=${initialVenue.id}&year=${prevYear}&month=${prevMonth}`
          ),
          fetch(
            `/api/events/by-venue?venueId=${initialVenue.id}&year=${currentYear}&month=${currentMonth}`
          ),
          fetch(
            `/api/events/by-venue?venueId=${initialVenue.id}&year=${nextYear}&month=${nextMonth}`
          ),
          fetch(
            `/api/events/by-venue?venueId=${initialVenue.id}&year=${nextNextYear}&month=${nextNextMonth}`
          ),
        ]);

        if (!responses.every((response) => response.ok)) {
          throw new Error("Failed to fetch events");
        }

        const allData = await Promise.all(
          responses.map((response) => response.json())
        );
        const combinedEvents = [
          ...allData[0],
          ...allData[1],
          ...allData[2],
          ...allData[3],
        ];

        setEvents(combinedEvents);

        // Get unique teams from all events
        const uniqueTeams = Array.from(
          new Map(
            combinedEvents
              .filter((event) => event.eventType === "game")
              .flatMap((event) => [event.homeTeam, event.awayTeam])
              .filter((team): team is Team => !!team)
              .map((team) => [team.id, team])
          ).values()
        );
        setTeams(uniqueTeams);
      } catch (error) {
        console.error("Error:", error);
        setError("Failed to load venue data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchVenueData();
  }, [initialVenue?.id, currentMonth, currentYear, nextMonth, nextYear]);
  const filterOptions = {
    sports: Array.from(
      new Set(events.filter((e) => e.sport).map((e) => e.sport))
    ).map((sport) => ({
      label: sport.charAt(0).toUpperCase() + sport.slice(1),
      value: sport,
    })),
    leagues: Array.from(
      new Set(events.filter((e) => e.league).map((e) => e.league))
    ).map((league) => ({
      label: league,
      value: league,
    })),
    teams: Array.isArray(teams)
      ? teams.map((team) => ({
          label: team.name,
          value: team.id,
        }))
      : [],
    types: Array.from(
      new Set(events.filter((e) => e.type).map((e) => e.type))
    ).map((type) => ({
      label: type.charAt(0).toUpperCase() + type.slice(1),
      value: type,
    })),
    startTimes: [
      { label: "Before 5 PM", value: "before5pm" },
      { label: "5 PM and later", value: "after5pm" },
      { label: "All", value: "all" },
    ],
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CalendarBanner venue={initialVenue} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CalendarInputs />
        <div ref={calendarRef}>
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
            </div>
          ) : (
            <MonthView
              events={events.map((event) => ({
                ...event,
                onClick: () => setSelectedEvent(event),
              }))}
              calendarType="venue"
              filterOptions={filterOptions}
              currentDate={currentDate}
              onMonthChange={handleMonthChange}
              view={view}
              setView={handleViewChange}
              venueMetroId={venueMetroId}
            />
          )}
        </div>

        {selectedEvent && (
          <EventModal
            event={selectedEvent}
            isOpen={!!selectedEvent}
            onClose={() => setSelectedEvent(null)}
          />
        )}
      </div>
    </div>
  );
}
