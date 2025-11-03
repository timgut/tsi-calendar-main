"use client";

import { useState, useMemo, useEffect } from "react";
import { Search } from "../ui/Search";
import { Team, Metro, Venue } from "@/utils/types";
import { getAllTeams, getMetros, getAllVenues } from "@/app/actions/getActions";
import { useRouter } from "next/navigation";

export function CalendarInputs() {
  const router = useRouter();
  const [teamSearch, setTeamSearch] = useState("");
  const [metroSearch, setMetroSearch] = useState("");
  const [venueSearch, setVenueSearch] = useState("");
  const [teams, setTeams] = useState<Team[]>([]);
  const [metros, setMetros] = useState<Metro[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const [teamsData, metrosData, venuesData] = await Promise.all([
        getAllTeams(),
        getMetros(),
        getAllVenues(),
      ]);
      setTeams(teamsData);
      setMetros(metrosData);
      setVenues(venuesData);
    };

    fetchData();
  }, []);

  // Memoize filtered results to prevent unnecessary recalculations
  const filteredTeams = useMemo(
    () =>
      teams.filter((team) =>
        team.name.toLowerCase().includes(teamSearch.toLowerCase())
      ),
    [teams, teamSearch]
  );

  const filteredMetros = useMemo(
    () =>
      metros.filter(
        (metro) =>
          metro.name.toLowerCase().includes(metroSearch.toLowerCase()) ||
          metro.state?.toLowerCase().includes(metroSearch.toLowerCase())
      ),
    [metros, metroSearch]
  );

  const filteredVenues = useMemo(
    () =>
      venues.filter((venue) =>
        venue.name.toLowerCase().includes(venueSearch.toLowerCase())
      ),
    [venues, venueSearch]
  );

  const handleSelect = (type: "team" | "metro" | "venue", id: string) => {
    router.push(`/${type}s/${id}`);

    setTeamSearch("");
    setMetroSearch("");
    setVenueSearch("");
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-accent/20 p-8 rounded-lg mb-6">
      {/* Team Search */}
      <div className="relative">
        <h2 className="text-lg font-medium mb-2">Team Calendars</h2>
        <Search
          placeholder="Search teams calendars..."
          value={teamSearch}
          onChange={setTeamSearch}
          onSearch={setTeamSearch}
          containerClassName="w-full"
        />
        {teamSearch && filteredTeams.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
            {filteredTeams.map((team) => (
              <button
                key={team.id}
                onClick={() => handleSelect("team", team.id)}
                className="w-full px-4 py-2 text-left hover:bg-gray-50"
              >
                {team.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Metro Search */}
      <div className="relative">
        <h2 className="text-lg font-medium mb-2">Metro Calendars</h2>
        <Search
          placeholder="Search city calendars..."
          value={metroSearch}
          onChange={setMetroSearch}
          onSearch={setMetroSearch}
          containerClassName="w-full"
        />
        {metroSearch && filteredMetros.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
            {filteredMetros.map((metro) => (
              <button
                key={metro.id}
                onClick={() => handleSelect("metro", metro.id)}
                className="w-full px-4 py-2 text-left hover:bg-gray-50"
              >
                {metro.name}
                {metro.state ? `, ${metro.state}` : ""}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Venue Search */}
      <div className="relative">
        <h2 className="text-lg font-medium mb-2">Venue Calendars</h2>
        <Search
          id="venue-search"
          placeholder="Search venues calendars..."
          value={venueSearch}
          onChange={setVenueSearch}
          onSearch={setVenueSearch}
          containerClassName="w-full"
        />
        {venueSearch && filteredVenues.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
            {filteredVenues.map((venue) => (
              <button
                key={venue.id}
                onClick={() => handleSelect("venue", venue.id)}
                className="w-full px-4 py-2 text-left hover:bg-gray-50"
              >
                {venue.name}, {venue.city}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
