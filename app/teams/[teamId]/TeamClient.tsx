"use client";

import { TeamCalendar } from "@/app/components/calendar/TeamCalendar";

interface TeamClientProps {
  team: {
    id: string;
    name: string;
    venueId: string;
  };
}

export function TeamClient({ team }: TeamClientProps) {
  return (
    <main className="container mx-auto px-4 py-8">
      <TeamCalendar 
        initialTeam={team}
      />
    </main>
  );
}