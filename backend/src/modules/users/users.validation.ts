import { z } from 'zod';
import { isValidTimeZone } from '../../utils/dates.js';

// Both fields are optional, but at least one must be sent
export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long').optional(),
    timezone: z.string().refine(isValidTimeZone, 'Invalid time zone').optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
