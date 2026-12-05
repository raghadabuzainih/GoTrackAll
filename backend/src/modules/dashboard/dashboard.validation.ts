import { z } from 'zod';

export const dashboardQuerySchema = z.object({
  // How many days ahead to look. Query strings are text, so "30" is converted to 30.
  days: z.coerce
    .number('Days must be a number')
    .int('Days must be a whole number')
    .min(1, 'Days must be at least 1')
    .max(365, 'Days must be at most 365')
    .default(30),
});

export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;
