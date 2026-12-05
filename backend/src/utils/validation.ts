// Small zod building blocks shared by all category modules.
import { z } from 'zod';

/** A calendar date as "YYYY-MM-DD", e.g. "2026-12-27". */
export const dateField = z.iso.date('Date must be in YYYY-MM-DD format');

/** Days before the due date to send the reminder (0 = on the due date). */
export const reminderDaysBeforeField = z
  .number('Reminder days must be a number')
  .int('Reminder days must be a whole number')
  .min(0, 'Reminder days cannot be negative')
  .max(365, 'Reminder days must be at most 365');

/** Route params like /tasks/:id */
export const idParamsSchema = z.object({
  id: z.uuid('Invalid id'),
});
