import { z } from 'zod';
import { dateField, reminderDaysBeforeField } from '../../utils/validation.js';

const titleField = z.string().trim().min(1, 'Title is required').max(200, 'Title is too long');
const directionField = z.enum(['i_owe', 'owed_to_me'], 'Debt type must be "i_owe" or "owed_to_me"');
const personNameField = z.string().trim().min(1, 'Person name is required').max(100, 'Person name is too long');
const amountField = z
  .number('Amount must be a number')
  .positive('Amount must be greater than 0')
  .max(9_999_999_999.99, 'Amount is too large')
  .multipleOf(0.01, 'Amount can have at most 2 decimal places');

export const createDebtSchema = z.object({
  title: titleField,
  direction: directionField,
  personName: personNameField,
  amount: amountField,
  dueDate: dateField.optional(),
  reminderDaysBefore: reminderDaysBeforeField.optional(),
});

// Every field is optional when updating; send dueDate: null to remove it
export const updateDebtSchema = z
  .object({
    title: titleField.optional(),
    direction: directionField.optional(),
    personName: personNameField.optional(),
    amount: amountField.optional(),
    dueDate: dateField.nullable().optional(),
    reminderDaysBefore: reminderDaysBeforeField.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' });

export const listDebtsQuerySchema = z.object({
  status: z.enum(['paid', 'not_paid']).optional(),
  direction: directionField.optional(),
});

export type CreateDebtInput = z.infer<typeof createDebtSchema>;
export type UpdateDebtInput = z.infer<typeof updateDebtSchema>;
export type ListDebtsQuery = z.infer<typeof listDebtsQuerySchema>;
