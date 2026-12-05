import { and, asc, eq, sql } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { notFound } from '../../utils/app-error.js';
import { trackedItems } from '../tracked-items/tracked-items.schema.js';
import { createTrackedItem, deleteTrackedItem, updateTrackedItem } from '../tracked-items/tracked-items.service.js';
import { personalReminders } from './personal-reminders.schema.js';
import type { CreateReminderInput, UpdateReminderInput } from './personal-reminders.validation.js';

const reminderColumns = {
  id: trackedItems.id,
  title: trackedItems.title,
  remindDate: personalReminders.remindDate,
  remindTime: personalReminders.remindTime,
  createdAt: trackedItems.createdAt,
  updatedAt: trackedItems.updatedAt,
};

export type PersonalReminder = {
  id: string;
  title: string;
  remindDate: string;
  remindTime: string | null;
  createdAt: Date;
  updatedAt: Date;
};

/** PostgreSQL returns times as "09:30:00"; the API uses "09:30". */
function toReminder(row: PersonalReminder): PersonalReminder {
  return { ...row, remindTime: row.remindTime ? row.remindTime.slice(0, 5) : null };
}

export async function listReminders(userId: string): Promise<PersonalReminder[]> {
  const rows = await db
    .select(reminderColumns)
    .from(trackedItems)
    .innerJoin(personalReminders, eq(personalReminders.itemId, trackedItems.id))
    .where(and(eq(trackedItems.userId, userId), eq(trackedItems.category, 'reminder')))
    // By date, then by time (reminders without a time first: they apply to the whole day)
    .orderBy(
      asc(personalReminders.remindDate),
      sql`${personalReminders.remindTime} ASC NULLS FIRST`,
      asc(trackedItems.createdAt),
    );

  return rows.map(toReminder);
}

export async function getReminder(userId: string, reminderId: string): Promise<PersonalReminder> {
  const [row] = await db
    .select(reminderColumns)
    .from(trackedItems)
    .innerJoin(personalReminders, eq(personalReminders.itemId, trackedItems.id))
    .where(and(eq(trackedItems.id, reminderId), eq(trackedItems.userId, userId)))
    .limit(1);

  if (!row) {
    throw notFound('Reminder not found');
  }
  return toReminder(row);
}

export async function createReminder(userId: string, input: CreateReminderInput): Promise<PersonalReminder> {
  const reminderId = await db.transaction(async (tx) => {
    const item = await createTrackedItem(tx, { userId, category: 'reminder', title: input.title });

    await tx.insert(personalReminders).values({
      itemId: item.id,
      remindDate: input.remindDate,
      remindTime: input.remindTime ?? null,
    });

    return item.id;
  });

  return getReminder(userId, reminderId);
}

export async function updateReminder(
  userId: string,
  reminderId: string,
  input: UpdateReminderInput,
): Promise<PersonalReminder> {
  await db.transaction(async (tx) => {
    const item = await updateTrackedItem(tx, userId, reminderId, 'reminder', { title: input.title });
    if (!item) {
      throw notFound('Reminder not found');
    }

    if (input.remindDate !== undefined || input.remindTime !== undefined) {
      await tx
        .update(personalReminders)
        .set({ remindDate: input.remindDate, remindTime: input.remindTime })
        .where(eq(personalReminders.itemId, reminderId));
    }
  });

  return getReminder(userId, reminderId);
}

export async function deleteReminder(userId: string, reminderId: string): Promise<void> {
  const deleted = await deleteTrackedItem(userId, reminderId, 'reminder');
  if (!deleted) {
    throw notFound('Reminder not found');
  }
}
