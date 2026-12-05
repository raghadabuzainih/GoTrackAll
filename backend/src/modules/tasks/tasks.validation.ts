import { z } from 'zod';
import { dateField, reminderDaysBeforeField } from '../../utils/validation.js';

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Task name is required').max(200, 'Task name is too long'),
  description: z.string().trim().max(2000, 'Description is too long').optional(),
  deadline: dateField,
  reminderDaysBefore: reminderDaysBeforeField.optional(),
});

// Every field is optional when updating; send null to clear the description
export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1, 'Task name is required').max(200, 'Task name is too long').optional(),
    description: z.string().trim().max(2000, 'Description is too long').nullable().optional(),
    deadline: dateField.optional(),
    reminderDaysBefore: reminderDaysBeforeField.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' });

export const listTasksQuerySchema = z.object({
  status: z.enum(['done', 'not_done']).optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;
