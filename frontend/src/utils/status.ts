import type { StatusTone } from '../components/StatusBadge';
import { daysBetween } from './dates';

type DateStatusWords = {
  /** For dates in the past, e.g. "Overdue" or "Expired" */
  past: string;
  /** For dates inside the "soon" window; leave out to show "Tomorrow" / "In N days" */
  soon?: string;
  /** For dates after the window, e.g. "Upcoming", "Up to date", "Fresh" */
  later: string;
};

/**
 * The badge for a date, as in the design:
 * past -> rose, today -> green "Today", within `soonDays` -> amber, later -> green/grey.
 */
export function dateStatus(
  today: string,
  date: string,
  soonDays: number,
  words: DateStatusWords,
  laterTone: StatusTone = 'active',
): { tone: StatusTone; label: string; daysLeft: number } {
  const daysLeft = daysBetween(today, date);
  if (daysLeft < 0) return { tone: 'overdue', label: words.past, daysLeft };
  if (daysLeft === 0) return { tone: 'active', label: 'Today', daysLeft };
  if (daysLeft <= soonDays) {
    const label = words.soon ?? (daysLeft === 1 ? 'Tomorrow' : `In ${daysLeft} days`);
    return { tone: 'due', label, daysLeft };
  }
  return { tone: laterTone, label: words.later, daysLeft };
}

/** "1 day before", "On the day", "7 days before" */
export function describeReminder(daysBefore: number): string {
  if (daysBefore === 0) return 'On the day';
  return daysBefore === 1 ? '1 day before' : `${daysBefore} days before`;
}
