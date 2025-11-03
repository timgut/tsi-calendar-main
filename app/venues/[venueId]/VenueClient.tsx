"use client";

import { VenueCalendar } from "@/app/components/calendar/VenueCalendar";

interface VenueClientProps {
  venue: {
    id: string;
    name: string;
    metroIds: string[];
  };
  venueMetroId?: string;
}

export function VenueClient({ venue, venueMetroId }: VenueClientProps) {
  return (
    <main className="container mx-auto px-4 py-8">
      <VenueCalendar 
        initialVenue={venue}
        venueMetroId={venueMetroId}
      />
    </main>
  );
}