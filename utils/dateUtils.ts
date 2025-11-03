import { format } from "date-fns";

export function parseEventTime(timeString: string | null): Date | null {
  if (!timeString || timeString === "TBD") return null;
  
  try {
    const [time, period] = timeString.split(" ");
    const [hours, minutes] = time.split(":");
    let hour = parseInt(hours, 10);
    
    // Convert to 24-hour format
    if (period === "PM" && hour !== 12) {
      hour += 12;
    } else if (period === "AM" && hour === 12) {
      hour = 0;
    }
    
    return new Date(1970, 0, 1, hour, parseInt(minutes, 10));
  } catch {
    console.error("Invalid time format:", timeString);
    return null;
  }
}

export function formatEventDate(date: Date | string): string {
  // If it's a string, convert to Date without timezone manipulation
  const eventDate = typeof date === 'string' ? new Date(date) : date;
  return format(eventDate, 'yyyy-MM-dd');
}

export function getTimeZoneAbbreviation(timezone: string = "America/New_York"): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZoneName: 'short',
      timeZone: timezone
    });
    
    return formatter.format(new Date()).split(' ')[1];
  } catch (error) {
    console.error('Error getting timezone:', error);
    return '';
  }
}

export function formatEventTime(time: string, timezone: string): string {
  if (!time || time === "TBD") return "TBD";
  
  try {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const twelveHour = hour % 12 || 12;
    const formattedTime = `${twelveHour}:${minutes} ${ampm}`;
    
    const tzAbbreviation = getTimeZoneAbbreviation(timezone);
    return `${formattedTime} ${tzAbbreviation}`;
  } catch (error) {
    console.error('Error formatting time:', error);
    return time;
  }
}

export function isSameDate(date1: string | Date, date2: Date): boolean {
  const d1 = typeof date1 === 'string' ? date1 : format(date1, 'yyyy-MM-dd');
  const d2 = format(date2, 'yyyy-MM-dd');
  return d1 === d2;
} 