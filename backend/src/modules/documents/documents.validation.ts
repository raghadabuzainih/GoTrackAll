import { z } from 'zod';
import { dateField, reminderDaysBeforeField } from '../../utils/validation.js';

const titleField = z.string().trim().min(1, 'Document name is required').max(200, 'Document name is too long');

export const createDocumentSchema = z
  .object({
    title: titleField,
    issueDate: dateField.optional(),
    expiryDate: dateField,
    reminderDaysBefore: reminderDaysBeforeField.optional(),
  })
  .refine((data) => !data.issueDate || data.issueDate <= data.expiryDate, {
    message: 'Issue date cannot be after the expiry date',
    path: ['issueDate'],
  });

// Send issueDate: null to remove it. (Issue/expiry order is checked in the service,
// because only one of the two dates may be sent.)
export const updateDocumentSchema = z
  .object({
    title: titleField.optional(),
    issueDate: dateField.nullable().optional(),
    expiryDate: dateField.optional(),
    reminderDaysBefore: reminderDaysBeforeField.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' });

export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;
