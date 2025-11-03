"use client";

import { useEffect, useRef, useState } from "react";
import { Event, Venue } from "@/utils/types";
import { MonthView } from "./MonthView";
import { CalendarBanner } from "../ui";
import { CalendarInputs } from "./CalendarInputs";
import { EventModal } from "./EventModal";
import { CalendarError } from "../errors/CalendarError";

interface TeamCalendarProps {
  initialTeam?: {
    id: string;
    name: string;
    venueId: string;
  };
}

export function TeamCalendar({ initialTeam }: TeamCalendarProps) {
  const savedDate = localStorage.getItem("calendarDate");
  const today = new Date();
  const initialDate = savedDate ? new Date(savedDate) : today;

  const [currentDate, setCurrentDate] = useState(initialDate);
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
    localStorage.setItem("calendarDate", newDate.toISOString());
    setCurrentMonth(month);
    setCurrentYear(year);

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

  // Create a wrapper function for setView
  const handleViewChange = (newView: "month" | "list") => {
    setView(newView);
    localStorage.setItem("calendarView", newView);
  };

  useEffect(() => {
    const fetchTeamData = async () => {
      if (!initialTeam?.id) return;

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
            `/api/events/by-team?teamId=${initialTeam.id}&year=${prevYear}&month=${prevMonth}`
          ),
          fetch(
            `/api/events/by-team?teamId=${initialTeam.id}&year=${currentYear}&month=${currentMonth}`
          ),
          fetch(
            `/api/events/by-team?teamId=${initialTeam.id}&year=${nextYear}&month=${nextMonth}`
          ),
          fetch(
            `/api/events/by-team?teamId=${initialTeam.id}&year=${nextNextYear}&month=${nextNextMonth}`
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

        // Get unique venues from all events
        const uniqueVenues = Array.from(
          new Map(
            combinedEvents
              .map((event) => event.venue)
              .filter((venue): venue is Venue => !!venue)
              .map((venue) => [venue.id, venue])
          ).values()
        );
        setVenues(uniqueVenues);
      } catch (error) {
        console.error("Error:", error);
        setError("Failed to load team data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTeamData();
  }, [initialTeam?.id, currentMonth, currentYear, nextMonth, nextYear]);

  const homeTeamPrimaryVenue = venues.find(
    (venue) => venue.id === initialTeam?.venueId
  );


  const filterOptions = {
    venues: venues.map((venue) => ({
      label: venue.name,
      value: venue.id,
    })),
    types: [
      { label: "Regular Season", value: "regular" },
      { label: "All Star", value: "allstar" },
      { label: "Preseason", value: "preseason" },
      { label: "Postseason", value: "postseason" },
    ],
    homeOrAway: [
      { label: "Home", value: "home" },
      { label: "Away", value: "away" },
      { label: "Neutral", value: "neutral" },
    ],
    startTimes: [
      { label: "Before 5 PM", value: "before5pm" },
      { label: "5 PM and later", value: "after5pm" },
      { label: "All", value: "all" },
    ],
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CalendarBanner team={initialTeam} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CalendarInputs />
        <div ref={calendarRef}>
          {/* Current Month Calendar */}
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
              calendarType="team"
              filterOptions={filterOptions}
              currentDate={currentDate}
              onMonthChange={handleMonthChange}
              homeTeamPrimaryVenue={homeTeamPrimaryVenue}
              view={view}
              setView={handleViewChange}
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
