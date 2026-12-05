import { z } from 'zod';
import { dateField } from '../../utils/validation.js';

const titleField = z.string().trim().min(1, 'Title is required').max(200, 'Title is too long');
// "HH:MM", 24-hour clock, e.g. "09:30" or "18:00"
const timeField = z.iso.time({ precision: -1, message: 'Time must be in HH:MM format' });

// No reminderDaysBefore here: a personal reminder fires at its own date and time
export const createReminderSchema = z.object({
  title: titleField,
  remindDate: dateField,
  remindTime: timeField.optional(),
});

// Send remindTime: null to remove the time
export const updateReminderSchema = z
  .object({
    title: titleField.optional(),
    remindDate: dateField.optional(),
    remindTime: timeField.nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' });

export type CreateReminderInput = z.infer<typeof createReminderSchema>;
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>;
