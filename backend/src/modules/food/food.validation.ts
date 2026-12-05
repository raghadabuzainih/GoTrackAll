import { z } from 'zod';
import { dateField, reminderDaysBeforeField } from '../../utils/validation.js';

const titleField = z.string().trim().min(1, 'Item name is required').max(200, 'Item name is too long');

export const createFoodItemSchema = z.object({
  title: titleField,
  expiryDate: dateField,
  reminderDaysBefore: reminderDaysBeforeField.optional(),
});

export const updateFoodItemSchema = z
  .object({
    title: titleField.optional(),
    expiryDate: dateField.optional(),
    reminderDaysBefore: reminderDaysBeforeField.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' });

export type CreateFoodItemInput = z.infer<typeof createFoodItemSchema>;
export type UpdateFoodItemInput = z.infer<typeof updateFoodItemSchema>;
