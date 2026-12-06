// Date helpers.
// All calendar dates in this app are plain "YYYY-MM-DD" strings (never JS Date objects),
// so they never shift because of time zones.

/** Returns true if `timeZone` is a valid IANA time zone name, e.g. "Europe/Berlin". */
export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Today's calendar date for a user in their time zone, as "YYYY-MM-DD". */
export function todayInTimeZone(timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';

  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Adds (or subtracts, if negative) whole days to a "YYYY-MM-DD" date: addDays("2026-12-27", 3) -> "2026-12-30". */
export function addDays(date: string, days: number): string {
  // Work in UTC so daylight-saving changes can't shift the result
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** Whole days from one "YYYY-MM-DD" date to another: daysBetween("2026-12-25", "2026-12-27") -> 2. */
export function daysBetween(from: string, to: string): number {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / MS_PER_DAY);
}
