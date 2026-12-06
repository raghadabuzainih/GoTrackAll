// Central list of all database tables.
// Each module owns its own *.schema.ts file; this file only re-exports them
// so Drizzle knows about every table in one place.

export * from '../modules/users/users.schema.js';
export * from '../modules/tracked-items/tracked-items.schema.js';
export * from '../modules/tasks/tasks.schema.js';
export * from '../modules/documents/documents.schema.js';
export * from '../modules/debts/debts.schema.js';
export * from '../modules/personal-care/personal-care.schema.js';
export * from '../modules/medicines/medicines.schema.js';
export * from '../modules/food/food.schema.js';
export * from '../modules/personal-reminders/personal-reminders.schema.js';
export * from '../modules/item-dates/item-dates.schema.js';
export * from '../modules/notifications/notifications.schema.js';
