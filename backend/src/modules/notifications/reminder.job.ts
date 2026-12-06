// The reminder job: every minute, creates the notifications that are due.
//
// Step A - due-date reminders (all categories except personal reminders):
//   notify when the user's local "today" is between
//   (due_date - reminder_days_before) and due_date.
//   Example: due 27 Dec, reminder_days_before = 1  -> notified on 26 Dec.
//   If the item was added late (e.g. on 27 Dec itself), it is still notified that day.
//
// Step B - personal reminders:
//   notify on remind_date, once remind_time has passed (or any time that day if no time).
//
// No duplicates: notifications has UNIQUE (item_id, kind, due_date), and every insert uses
// ON CONFLICT DO NOTHING. Running the job twice, or changing reminder_days_before after a
// notification was sent, never creates a second notification for the same due date.

import { and, eq, isNull, ne, sql } from 'drizzle-orm';
import { schedule } from 'node-cron';
import { db } from '../../db/index.js';
import { daysBetween } from '../../utils/dates.js';
import { debts } from '../debts/debts.schema.js';
import { itemDueDates } from '../item-dates/item-dates.schema.js';
import { personalReminders } from '../personal-reminders/personal-reminders.schema.js';
import { trackedItems } from '../tracked-items/tracked-items.schema.js';
import { users } from '../users/users.schema.js';
import { buildDueSoonMessage, buildReminderMessage } from './notifications.messages.js';
import { notifications, type NewNotification } from './notifications.schema.js';

// The current date / time where each user lives (calculated by PostgreSQL from users.timezone)
const userLocalNow = sql`(now() AT TIME ZONE ${users.timezone})`;
const userLocalToday = sql<string>`(${userLocalNow})::date`;

/** Step A: "X is due in N days" notifications. Returns how many were created. */
async function createDueSoonNotifications(): Promise<number> {
  const rows = await db
    .select({
      userId: trackedItems.userId,
      itemId: trackedItems.id,
      category: trackedItems.category,
      title: trackedItems.title,
      dueDate: itemDueDates.dueDate,
      today: userLocalToday,
      debtDirection: debts.direction,
      personName: debts.personName,
    })
    .from(trackedItems)
    .innerJoin(users, eq(users.id, trackedItems.userId))
    .innerJoin(itemDueDates, eq(itemDueDates.itemId, trackedItems.id))
    // Only debts have a matching row here; for other categories these columns are NULL
    .leftJoin(debts, eq(debts.itemId, trackedItems.id))
    .where(
      and(
        isNull(trackedItems.completedAt), // skip done tasks and paid debts
        ne(trackedItems.category, 'reminder'), // personal reminders are handled in step B
        sql`${userLocalToday} BETWEEN ${itemDueDates.dueDate} - ${trackedItems.reminderDaysBefore} AND ${itemDueDates.dueDate}`,
      ),
    );

  if (rows.length === 0) {
    return 0;
  }

  const newNotifications: NewNotification[] = rows.map((row) => ({
    userId: row.userId,
    itemId: row.itemId,
    kind: 'due_soon',
    dueDate: row.dueDate,
    message: buildDueSoonMessage({
      category: row.category,
      title: row.title,
      dueDate: row.dueDate,
      daysLeft: daysBetween(row.today, row.dueDate),
      debtDirection: row.debtDirection,
      personName: row.personName,
    }),
  }));

  const created = await db
    .insert(notifications)
    .values(newNotifications)
    .onConflictDoNothing({ target: [notifications.itemId, notifications.kind, notifications.dueDate] })
    .returning({ id: notifications.id });

  return created.length;
}

/** Step B: personal reminders whose date (and time) has come. Returns how many were created. */
async function createPersonalReminderNotifications(): Promise<number> {
  const rows = await db
    .select({
      userId: trackedItems.userId,
      itemId: trackedItems.id,
      title: trackedItems.title,
      remindDate: personalReminders.remindDate,
      remindTime: personalReminders.remindTime,
    })
    .from(trackedItems)
    .innerJoin(users, eq(users.id, trackedItems.userId))
    .innerJoin(personalReminders, eq(personalReminders.itemId, trackedItems.id))
    .where(
      and(
        eq(personalReminders.remindDate, userLocalToday),
        sql`(${personalReminders.remindTime} IS NULL OR ${personalReminders.remindTime} <= (${userLocalNow})::time)`,
      ),
    );

  if (rows.length === 0) {
    return 0;
  }

  const newNotifications: NewNotification[] = rows.map((row) => ({
    userId: row.userId,
    itemId: row.itemId,
    kind: 'reminder',
    dueDate: row.remindDate,
    message: buildReminderMessage(row.title, row.remindTime),
  }));

  const created = await db
    .insert(notifications)
    .values(newNotifications)
    .onConflictDoNothing({ target: [notifications.itemId, notifications.kind, notifications.dueDate] })
    .returning({ id: notifications.id });

  return created.length;
}

/** Runs both steps once. Exported so it can also be run by hand (e.g. in tests). */
export async function runReminderCheck(): Promise<{ dueSoon: number; reminders: number }> {
  const dueSoon = await createDueSoonNotifications();
  const reminders = await createPersonalReminderNotifications();
  return { dueSoon, reminders };
}

/** Starts the job: once right away (to catch up after a restart), then every minute. */
export function startReminderJob(): void {
  const run = async () => {
    try {
      const result = await runReminderCheck();
      if (result.dueSoon > 0 || result.reminders > 0) {
        console.log(`Reminder job: created ${result.dueSoon} due-soon and ${result.reminders} reminder notifications`);
      }
    } catch (error) {
      // Never crash the server because of the job; try again next minute
      console.error('Reminder job failed:', error);
    }
  };

  void run();

  // "* * * * *" = every minute. noOverlap: skip a run if the previous one is still going.
  schedule('* * * * *', run, { name: 'reminder-job', noOverlap: true });
}
