// Small helpers for "YYYY-MM-DD" date strings (the format the API uses).

/** Today's date in the given time zone, e.g. "2026-12-06". */
export function todayIn(timeZone: string): string {
  // The "en-CA" locale happens to format dates as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date());
}

/** Whole days from `from` to `to` (negative if `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  const ms = Date.parse(to) - Date.parse(from); // both parsed as midnight UTC
  return Math.round(ms / 86_400_000);
}

/** "2026-12-04" -> "Dec 04, 2026" (the design's date format) */
export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(date),
  );
}

/** "2026-12-06" -> "Sunday, December 6, 2026" */
export function formatLongDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date));
}

/** "2026-12-06" + 3 -> "2026-12-09" */
export function addDays(date: string, days: number): string {
  const d = new Date(date); // midnight UTC
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The Monday of the week that contains `date` */
export function startOfWeek(date: string): string {
  const weekday = (new Date(date).getUTCDay() + 6) % 7; // Monday = 0 ... Sunday = 6
  return addDays(date, -weekday);
}

/** The local calendar date ("YYYY-MM-DD") of an ISO timestamp, in the given time zone */
export function dateOfTimestamp(timestamp: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date(timestamp));
}

/** "18:30" -> "6:30 PM" */
export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

/** 0 -> "today", 1 -> "tomorrow", -1 -> "yesterday", 5 -> "in 5 days", -3 -> "3 days ago" */
export function describeDays(days: number): string {
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days === -1) return 'yesterday';
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}

/** An ISO timestamp in the browser's local time, e.g. "6 Dec, 09:15" */
export function formatDateTime(timestamp: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(
    new Date(timestamp),
  );
}
