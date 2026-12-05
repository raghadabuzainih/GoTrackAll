import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  CLIENT_ORIGIN: z.url('CLIENT_ORIGIN must be a full URL, e.g. http://localhost:5173'),
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  // Stop immediately with a readable message instead of failing later in a confusing way
  console.error('Invalid environment variables in backend/.env:');
  console.error(z.prettifyError(result.error));
  process.exit(1);
}

export const env = {
  ...result.data,
  // Normalize to "protocol://host:port" so a trailing slash in .env does not break the origin check
  CLIENT_ORIGIN: new URL(result.data.CLIENT_ORIGIN).origin,
};

export const isProduction = env.NODE_ENV === 'production';
