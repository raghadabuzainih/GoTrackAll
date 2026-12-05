import { z } from 'zod';
import { dateField, reminderDaysBeforeField } from '../../utils/validation.js';

const titleField = z.string().trim().min(1, 'Product name is required').max(200, 'Product name is too long');
// The number printed in the open-jar icon, e.g. 6M -> 6, 12M -> 12
const paoMonthsField = z
  .number('PAO must be a number of months')
  .int('PAO must be a whole number of months')
  .min(1, 'PAO must be at least 1 month')
  .max(120, 'PAO must be at most 120 months');

export const createPersonalCareSchema = z.object({
  title: titleField,
  expiryDate: dateField.optional(),
  openedDate: dateField.optional(),
  paoMonths: paoMonthsField.optional(),
  reminderDaysBefore: reminderDaysBeforeField.optional(),
});

// Every field is optional when updating; send null to remove a date or the PAO
export const updatePersonalCareSchema = z
  .object({
    title: titleField.optional(),
    expiryDate: dateField.nullable().optional(),
    openedDate: dateField.nullable().optional(),
    paoMonths: paoMonthsField.nullable().optional(),
    reminderDaysBefore: reminderDaysBeforeField.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' });

export type CreatePersonalCareInput = z.infer<typeof createPersonalCareSchema>;
export type UpdatePersonalCareInput = z.infer<typeof updatePersonalCareSchema>;
