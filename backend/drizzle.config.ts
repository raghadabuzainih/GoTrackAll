import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

config({ quiet: true });

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing in backend/.env');
}

export default defineConfig({
  dialect: 'postgresql',
  // Every module keeps its tables in its own *.schema.ts file
  schema: './src/modules/**/*.schema.ts',
  // Generated SQL migration files go here
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  }
});
