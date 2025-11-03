"use client";

import { useEffect, useRef, useState } from "react";
import { Event, Team, Venue } from "@/utils/types";
import { MonthView } from "./MonthView";
import { CalendarBanner } from "../ui";
import { CalendarInputs } from "./CalendarInputs";
import { EventModal } from "./EventModal";
import { getTeamsAndVenuesByMetro } from "@/app/actions/getActions";
import { CalendarError } from "../errors/CalendarError";

interface MetroCalendarProps {
  initialMetro?: {
    id: string;
    name: string;
    state: string;
    city?: string;
    extendedMetroIds?: string[];
    extendedMetroNames?: string[];
  };
  venueMetroId?: string;
}

export function MetroCalendar({ initialMetro, venueMetroId }: MetroCalendarProps) {
  const savedDate = localStorage.getItem("calendarDate");
  const initialDate = savedDate ? new Date(savedDate) : new Date();
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<boolean>(false);
  const [currentDate, setCurrentDate] = useState(initialDate);
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
  const [nextMonth, setNextMonth] = useState(currentMonth + 1);
  const [showExtendedMetros, setShowExtendedMetros] = useState(false);
  const savedView = localStorage.getItem("calendarView") || "month";
  const [view, setView] = useState<"month" | "list">(
    savedView as "month" | "list"
  );
  // Get current and next month
  const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear;

  // Add ref for calendar container
  const calendarRef = useRef<HTMLDivElement>(null);

  // Convert filterOptions to state
  const [filterOptions, setFilterOptions] = useState({
    sports: [] as { label: string; value: string }[],
    leagues: [] as { label: string; value: string }[],
    teams: [] as { label: string; value: string }[],
    venues: [] as { label: string; value: string }[],
    types: [] as { label: string; value: string }[],
    startTimes: [
      { label: "Before 5 PM", value: "Before 5 PM" },
      { label: "5 PM and later", value: "After 5 PM" },
      { label: "All", value: "all" },
    ],
  });

  // Update filterOptions when events, teams, or venues change
  useEffect(() => {
    
    // If we're showing extended metros, we need to include venues from those metros
    if (showExtendedMetros && initialMetro?.extendedMetroIds?.length) {
      // Fetch venues for extended metros if we don't already have them
      const fetchExtendedVenues = async () => {
        const results = await Promise.all(
          initialMetro?.extendedMetroIds?.map((metroId) =>
            getTeamsAndVenuesByMetro(metroId)
          ) || []
        );
        
        // Combine all venues from extended metros
        const extendedVenues = results.flatMap((result) => result.venues);
        
        // Create a Map to deduplicate venues by ID
        const venueMap = new Map();
        
        // Add primary metro venues
        venues.forEach(venue => {
          venueMap.set(venue.id, venue);
        });
        
        // Add extended metro venues
        extendedVenues.forEach(venue => {
          venueMap.set(venue.id, venue);
        });
        
        // Convert to format needed for filterOptions
        const allVenues = Array.from(venueMap.values()).map(venue => ({
          label: venue.name,
          value: venue.id,
        }));
        
        // Update filterOptions with all venues
        setFilterOptions({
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
          teams: teams.map((team) => ({
            label: team.name,
            value: team.id,
          })),
          venues: allVenues,
          types: Array.from(
            new Set(events.filter((e) => e.type).map((e) => e.type))
          ).map((type) => ({
            label: type.charAt(0).toUpperCase() + type.slice(1),
            value: type,
          })),
          startTimes: [
            { label: "Before 5 PM", value: "Before 5 PM" },
            { label: "5 PM and later", value: "After 5 PM" },
            { label: "All", value: "all" },
          ],
        });
      };
      
      fetchExtendedVenues();
    } else {
      // Regular update with just primary metro venues
      setFilterOptions({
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
        teams: teams.map((team) => ({
          label: team.name,
          value: team.id,
        })),
        venues: venues.map((venue) => ({
          label: venue.name,
          value: venue.id,
        })),
        types: Array.from(
          new Set(events.filter((e) => e.type).map((e) => e.type))
        ).map((type) => ({
          label: type.charAt(0).toUpperCase() + type.slice(1),
          value: type,
        })),
        startTimes: [
          { label: "Before 5 PM", value: "Before 5 PM" },
          { label: "5 PM and later", value: "After 5 PM" },
          { label: "All", value: "all" },
        ],
      });
    }
  }, [events, teams, venues, showExtendedMetros, initialMetro?.extendedMetroIds]);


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

  const handleShowExtendedMetros = async () => {
    // Toggle the extended metros state
    const newShowExtendedMetros = !showExtendedMetros;
    
    // Set loading state
    setIsLoading(true);
    
    try {
      // Step 1: Update the state
      setShowExtendedMetros(newShowExtendedMetros);
      
      // If no initialMetro, nothing more to do
      if (!initialMetro?.id) {
        setIsLoading(false);
        return;
      }
      
      // Step 2: Fetch events with the new showExtendedMetros value
      const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
      const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
      const nextNextMonth = nextMonth === 12 ? 1 : nextMonth + 1;
      const nextNextYear = nextMonth === 12 ? nextYear + 1 : nextYear;
      
      // fetching 4 months to ensure we get all events, this is to ensure we don't miss any events that span two months
      const responses = await Promise.all([
        fetch(`/api/events/by-metro?metroId=${initialMetro.id}&year=${prevYear}&month=${prevMonth}&showExtendedMetros=${newShowExtendedMetros}`),
        fetch(`/api/events/by-metro?metroId=${initialMetro.id}&year=${currentYear}&month=${currentMonth}&showExtendedMetros=${newShowExtendedMetros}`),
        fetch(`/api/events/by-metro?metroId=${initialMetro.id}&year=${nextYear}&month=${nextMonth}&showExtendedMetros=${newShowExtendedMetros}`),
        fetch(`/api/events/by-metro?metroId=${initialMetro.id}&year=${nextNextYear}&month=${nextNextMonth}&showExtendedMetros=${newShowExtendedMetros}`)
      ]);
      
      if (!responses.every(response => response.ok)) {
        throw new Error("Failed to fetch events");
      }
      
      const allData = await Promise.all(responses.map(response => response.json()));
      const combinedEvents = [...allData[0], ...allData[1], ...allData[2], ...allData[3]];
      
      // Step 3: Update the events state
      setEvents(combinedEvents);
      
      // Step 4: Handle venues for filterOptions
      if (newShowExtendedMetros && initialMetro?.extendedMetroIds?.length) {
        
        // Fetch venues for extended metros
        const extendedMetroData = await Promise.all(
          initialMetro.extendedMetroIds.map(metroId => getTeamsAndVenuesByMetro(metroId))
        );
        
        // Get all extended venues
        const extendedVenues = extendedMetroData.flatMap(data => data.venues);
        
        // Combine primary and extended venues
        const combinedVenues = [...venues, ...extendedVenues];
        
        // Deduplicate venues by ID
        const uniqueVenues = Array.from(
          new Map(combinedVenues.map(venue => [venue.id, venue])).values()
        );
        
        // Create venue options for the filter
        const venueOptions = uniqueVenues.map(venue => ({
          label: venue.name,
          value: venue.id
        }));

        // Update filter options
        setFilterOptions(prev => ({
          ...prev,
          venues: venueOptions
        }));
      } else {
        // When disabling extended metros, reset to primary venues only
        const primaryVenueOptions = venues.map(venue => ({
          label: venue.name,
          value: venue.id
        }));
        
        setFilterOptions(prev => ({
          ...prev,
          venues: primaryVenueOptions
        }));
      }
    } catch (error) {
      console.error('Error toggling extended metros:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewChange = (newView: "month" | "list") => {
    setView(newView);
    localStorage.setItem("calendarView", newView);
  };

  useEffect(() => {
    const fetchMetroData = async () => {
      if (!initialMetro?.id) return;

      setIsLoading(true);
      try {
        const data = await getTeamsAndVenuesByMetro(initialMetro.id);
        setTeams(data.teams);
        setVenues(data.venues);

        // Calculate all months needed
        const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
        const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
        const nextNextMonth = nextMonth === 12 ? 1 : nextMonth + 1;
        const nextNextYear = nextMonth === 12 ? nextYear + 1 : nextYear;

        // Fetch all four months, we fetch four months because occasionally an event may span two months (end and beginning of next month) or if an event is incorrectly parsed and uploaded with the wrong date and is added to the wrong month, this ensures we get the correct event. It only slightly slows down the page load time but we should be cautious of over fetching as the app grows.
        const responses = await Promise.all([
          fetch(
            `/api/events/by-metro?metroId=${initialMetro.id}&year=${prevYear}&month=${prevMonth}&showExtendedMetros=${showExtendedMetros}`
          ),
          fetch(
            `/api/events/by-metro?metroId=${initialMetro.id}&year=${currentYear}&month=${currentMonth}&showExtendedMetros=${showExtendedMetros}`
          ),
          fetch(
            `/api/events/by-metro?metroId=${initialMetro.id}&year=${nextYear}&month=${nextMonth}&showExtendedMetros=${showExtendedMetros}`
          ),
          fetch(
            `/api/events/by-metro?metroId=${initialMetro.id}&year=${nextNextYear}&month=${nextNextMonth}&showExtendedMetros=${showExtendedMetros}`
          ),
        ]);

        // Check if all responses are ok
        if (!responses.every((response) => response.ok)) {
          throw new Error("Failed to fetch events");
        }

        // Get all data
        const allData = await Promise.all(
          responses.map((response) => response.json())
        );

        // Combine all events
        const combinedEvents = [
          ...allData[0],
          ...allData[1],
          ...allData[2],
          ...allData[3],
        ];

        // Combine all events
        setEvents(combinedEvents);
      } catch (error) {
        console.error("Error:", error);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMetroData();
  }, [
    initialMetro?.id,
    currentMonth,
    currentYear,
    nextMonth,
    nextYear,
    showExtendedMetros,
  ]);

  return (
    <div>
      <div className="max-w-7xl mx-auto mt-8 px-4 sm:px-6 lg:px-8">
        <CalendarBanner metro={initialMetro} />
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
              calendarType="metro"
              filterOptions={filterOptions}
              currentDate={currentDate}
              onMonthChange={handleMonthChange}
              handleShowExtendedMetros={handleShowExtendedMetros}
              showExtendedMetros={showExtendedMetros}
              extendedMetroIds={initialMetro?.extendedMetroIds}
              extendedMetroNames={initialMetro?.extendedMetroNames}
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
