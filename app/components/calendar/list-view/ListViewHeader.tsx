import { cn } from "@/lib/utils";

interface ListViewHeaderProps {
  calendarType?: "team" | "metro" | "venue";
  className?: string;
}

export function ListViewHeader({ calendarType = "team", className }: ListViewHeaderProps) {
  return (
    <div className={cn(
      "grid bg-blue-900 text-white px-4 py-3 rounded-t-lg text-sm font-medium",
      // Mobile first grid layout
      "grid-cols-3 gap-2",
      // Tablet and up layout
      "md:gap-4",
      calendarType === "metro" 
        ? "md:grid-cols-6" 
        : "md:grid-cols-7",
      className
    )}>
      {/* Mobile View: Show only essential columns */}
      <div className="md:hidden">When</div>
      <div className="md:hidden">What</div>
      <div className="md:hidden">Where</div>

      {/* Desktop View */}
      {calendarType !== "metro" && (
        <div className="hidden md:block">Date</div>
      )}
      <div className="hidden md:block">Time</div>
      <div className="hidden md:block col-span-2">Event</div>
      <div className="hidden md:block">Venue</div>
      <div className="hidden md:block">Location</div>
      <div className="hidden md:block justify-self-end mr-16">Tickets</div>
    </div>
  );
}
