import { z } from 'zod';
import { dateField, reminderDaysBeforeField } from '../../utils/validation.js';

const titleField = z.string().trim().min(1, 'Medicine name is required').max(200, 'Medicine name is too long');

export const createMedicineSchema = z.object({
  title: titleField,
  expiryDate: dateField,
  reminderDaysBefore: reminderDaysBeforeField.optional(),
});

export const updateMedicineSchema = z
  .object({
    title: titleField.optional(),
    expiryDate: dateField.optional(),
    reminderDaysBefore: reminderDaysBeforeField.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' });

export type CreateMedicineInput = z.infer<typeof createMedicineSchema>;
export type UpdateMedicineInput = z.infer<typeof updateMedicineSchema>;
