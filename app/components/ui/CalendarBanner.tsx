"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

interface CalendarBannerProps {
  metro?: { name: string; state: string };
  team?: { name: string };
  venue?: { name: string };
  className?: string;
  logoUrl?: string;
}

export function CalendarBanner({
  metro,
  team,
  venue,
  className,
  logoUrl = "/banner-logo.svg",
}: CalendarBannerProps) {
  const pathname = usePathname();

  const title = useMemo(() => {
    if (pathname?.includes("/metros/") && metro)
      return `${metro.name}${metro.state ? `, ${metro.state}` : ""}`;
    if (pathname?.includes("/teams/") && team) return team.name;
    if (pathname?.includes("/venues/") && venue) return venue.name;
    return "The Stadium Insiders";
  }, [pathname, metro, team, venue]);

  return (
    <div
      className={cn(
        "relative w-full",
        "text-white",
        "py-4 sm:py-12 md:py-16",
        "rounded-lg sm:rounded-xl",
        className
      )}
    >
      {/* Background Image */}
      <div 
        className="absolute -inset-[1px] rounded-2xl sm:rounded-2xl w-full h-full overflow-hidden"
        style={{
          backgroundImage: "url('/c-banner-bg.png')",
          backgroundSize: "100% 100%",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          opacity: 1
        }}
      />

      {/* Content Container */}
      <div className="relative overflow-visible flex flex-col items-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6 sm:gap-8 md:gap-12">
          {/* Large Logo - Adjusted to extend outside banner */}
          <div className="relative overflow-visible" style={{ marginTop: '-40%', marginBottom: '-40%' }}>
            <Image
              src={logoUrl}
              alt="Logo"
              width={250}
              height={250}
              className="w-[140px] sm:w-[180px] md:w-[250px] object-contain overflow-visible"
              priority
            />
          </div>

          {/* Text Content */}
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl uppercase font-bold tracking-tight leading-tight">
              {title}
            </h1>
            <p className="mt-2 sm:mt-3 md:mt-4 text-lg sm:text-xl md:text-2xl font-bold text-white">
              Ultimate Sports Calendar
            </p>
          </div>
        </div>
      </div>

      {/* Optional decorative elements */}
      <div className="absolute bottom-0 left-0 w-full h-0.5 sm:h-1 bg-gradient-to-r from-blue-400/0 via-blue-400/20 to-blue-400/0" />
    </div>
  );
}
