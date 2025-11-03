"use client";

import { Event } from "@/utils/types";
import { ListViewHeader } from "./ListViewHeader";
import { ListCard } from "./ListCard";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { EventModal } from "../EventModal";
import { useState } from "react";

interface ListViewProps {
  events: Event[];
  calendarType?: "team" | "metro" | "venue";
  className?: string;
  currentDate?: Date;
  onMonthChange?: (month: number, year: number) => void;
}

export function ListView({ 
  events, 
  calendarType = "team",
  className,
  currentDate
}: ListViewProps) {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const handleEventClick = (event: Event) => {
    if (event.eventType === undefined) {
      event.eventType = "game"; // Set default event type if not provided
    }
    setSelectedEvent(event);
  };

  const isDateInRange = (dateString: string) => {
    // Parse the YYYY-MM-DD format directly without time component
    const [year, month, day] = dateString.split('-').map(Number);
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

  const sortedEvents = [...events]
    .filter(event => isDateInRange(event.startDate))
    .sort((a, b) => {
      // Compare date strings directly
      if (a.startDate < b.startDate) return -1;
      if (a.startDate > b.startDate) return 1;
      
      // If dates are equal, compare times
      if (a.startTime && b.startTime) {
        return a.startTime.localeCompare(b.startTime);
      }
      
      return 0;
    });

  // Group events by date if metro calendar
  const groupedEvents = calendarType === "metro" 
    ? sortedEvents.reduce((groups: Record<string, Event[]>, event) => {
        // Use the date string directly as the key
        const dateKey = event.startDate;
        if (!groups[dateKey]) {
          groups[dateKey] = [];
        }
        groups[dateKey].push(event);
        return groups;
      }, {})
    : null;

  // Sort dates for metro calendar
  const sortedDates = calendarType === "metro"
    ? Object.keys(groupedEvents!).sort()
    : [];

    const formatEventDate = (dateString: string) => {
      // Create date from YYYY-MM-DD string without time component
      const [year, month, day] = dateString.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      return format(date, "EEEE, MMMM d, yyyy");
    };

  return (
    <div className={cn("w-full border border-gray-200 rounded-lg overflow-hidden", className)}>
      <ListViewHeader calendarType={calendarType} />
      
      <div className="divide-y divide-gray-200">
        {sortedEvents.length > 0 ? (
          calendarType === "metro" ? (
            sortedDates.map(date => (
              <div key={date}>
                <div className="w-full bg-primary text-white py-2 text-center font-medium">
                  {formatEventDate(date)}
                </div>
                <div className="divide-y divide-gray-200">
                  {groupedEvents![date].map((event) => (
                    <ListCard
                      key={event.id}
                      event={event}
                      calendarType={calendarType}
                      onClick={() => handleEventClick(event)}
                    />
                  ))}
                </div>
              </div>
            ))
          ) : (
            sortedEvents.map((event) => (
              <ListCard
                key={event.id}
                event={event}
                calendarType={calendarType}
                onClick={() => handleEventClick(event)}
              />
            ))
          )
        ) : (
          <div className="text-center py-8 text-gray-500">
            No events found
          </div>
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
  );
}
