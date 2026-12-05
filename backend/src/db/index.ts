import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { env } from '../config/env.js';
import * as schema from './schema.js';

// The low-level PostgreSQL connection (connection pool)
export const client = postgres(env.DATABASE_URL);

// The Drizzle instance used by all services to run queries
export const db = drizzle(client, { schema });
