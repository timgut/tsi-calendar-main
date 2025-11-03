"use client";

import { MetroCalendar } from "@/app/components/calendar/MetroCalendar";
import { Loader } from "@/app/components/Loader";
import { useState, useEffect } from "react";

interface MetroClientProps {
  initialMetro: {
    id: string;
    name: string;
    state: string;
    city?: string;
    extendedMetroIds?: string[];
    extendedMetroNames?: string[];
  };
}

export function MetroClient({ initialMetro }: MetroClientProps) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate data loading time to prevent flash
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader text="Loading Metro Data..." />
      </div>
    );
  }

  return (
    <div>
      <MetroCalendar initialMetro={initialMetro} />
    </div>
  );
}
