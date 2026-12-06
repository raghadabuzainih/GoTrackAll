// Builds the text of each notification.
import type { ItemCategory } from '../tracked-items/tracked-items.schema.js';

type DueSoonMessageData = {
  category: ItemCategory;
  title: string;
  dueDate: string;
  daysLeft: number;
  // Only for debts
  debtDirection: 'i_owe' | 'owed_to_me' | null;
  personName: string | null;
};

/** 0 -> "today", 1 -> "tomorrow", 5 -> "in 5 days" */
function whenText(daysLeft: number): string {
  if (daysLeft === 0) return 'today';
  if (daysLeft === 1) return 'tomorrow';
  return `in ${daysLeft} days`;
}

/** "2026-12-27" -> "27 Dec" */
function shortDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

/**
 * Examples:
 *   "Renew gym" is due tomorrow (27 Dec)
 *   "Passport" expires in 7 days (27 Dec)
 *   You owe Ali: "Loan" is due today (27 Dec)
 *   Sara owes you: "Lunch" is due in 3 days (27 Dec)
 */
export function buildDueSoonMessage(data: DueSoonMessageData): string {
  const when = `${whenText(data.daysLeft)} (${shortDate(data.dueDate)})`;

  switch (data.category) {
    case 'task':
      return `"${data.title}" is due ${when}`;
    case 'debt':
      if (data.debtDirection === 'i_owe') {
        return `You owe ${data.personName}: "${data.title}" is due ${when}`;
      }
      return `${data.personName} owes you: "${data.title}" is due ${when}`;
    default:
      // document, personal_care, medicine, food
      return `"${data.title}" expires ${when}`;
  }
}

/** "Reminder: Call mom" or "Reminder: Call mom (18:30)" */
export function buildReminderMessage(title: string, remindTime: string | null): string {
  return remindTime ? `Reminder: ${title} (${remindTime.slice(0, 5)})` : `Reminder: ${title}`;
}
