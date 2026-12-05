// Central list of all database tables.
// Each module owns its own *.schema.ts file; this file only re-exports them
// so Drizzle knows about every table in one place.

export * from '../modules/users/users.schema.js';
