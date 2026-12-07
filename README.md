# GoTrackAll

A personal tracker for the things you don't want to forget: tasks, documents and renewals, debts and payments, personal care, medicines, food expiry dates and reminders. It has a dashboard with a calendar view, search, and notifications for items that are due or expiring.

## Features

- **Seven categories:** tasks, documents & renewals, debts & payments (money you owe or are owed), personal care products, medicines, food & groceries, and personal reminders.
- **Dashboard:** summary cards, a month calendar of due dates, and upcoming items across all categories.
- **Automatic notifications:** a background job runs every minute and notifies you N days before an item's due date (configurable per item, 0 = on the day). Personal reminders fire on their date and time.
- **Time zone aware:** "today" is calculated in each user's own time zone.
- **No duplicate notifications:** one notification per item, kind and due date, even if the job runs twice or the reminder setting changes.
- **Complete tasks and mark debts as paid**, which removes them from the active lists and reminders.
- **Personal care expiry logic:** the effective expiry date is calculated from the product's period-after-opening (PAO).
- **Global search** across all categories, and an unread-notifications badge.
- **Authentication:** register / login, change password (which signs out all other sessions), and a settings page.
- **Input validation** on every API route (Zod on the server, Formik + Yup on the client).

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, MUI, React Router, Formik + Yup
- **Backend:** Node.js, Express 5, TypeScript, Drizzle ORM, PostgreSQL, Zod, JWT auth (argon2 password hashing), node-cron

## Project structure

```
GoTrackAll/
├── backend/    Express API (src/modules, src/db, migrations)
├── frontend/   React (src/features, src/components, src/pages)
└── package.json  Root script that runs both together
```

## Database design

PostgreSQL, managed with Drizzle ORM. Each backend module owns its `*.schema.ts`, and SQL migrations live in `backend/migrations`.

### Structure

- **`tracked_items`** is a shared parent table with one row per item of any category (title, owner, category, `reminder_days_before`, `completed_at`).
- Each category has its own table (`tasks`, `documents`, `debts`, `personal_care`, `medicines`, `food_items`, `personal_reminders`) holding only its specific fields. Each one is linked by `item_id`.
- The foreign key is composite: `(item_id, category)` references `tracked_items (id, category)`. A `CHECK` on each child table fixes its category, so a task row can only ever point to an item of category `task`.
- **`item_due_dates`** is a SQL view that unions the one important date of every category (task deadline, expiry date, debt due date, reminder date...) into a single `due_date` column. The dashboard and the reminder job use it, so they treat all categories the same way and no date is stored twice.
- **`notifications`** stores the message text at creation time, so it stays a true record even if the item changes later.

## Getting started

### Prerequisites

- Node.js and npm
- A running PostgreSQL database

### 1. Install dependencies

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configure the backend

Create `backend/.env` with:

```
DATABASE_URL=postgres://user:password@localhost:5432/gotrackall
JWT_SECRET=a-long-random-string
CLIENT_ORIGIN=http://localhost:5173
PORT=3000
NODE_ENV=development
```

The frontend expects the API at `http://localhost:3000/api` (see `frontend/src/config.ts`), so keep `PORT=3000` or update that file.

### 3. Set up the database

```bash
cd backend
npm run db:migrate
npm run db:seed-demo   # optional: load demo data
```

### 4. Run the site

From the repository root:

```bash
npm run dev
```

This starts the backend and the frontend together. Open the URL Vite prints (usually http://localhost:5173).

## Scripts

| Location  | Command                | What it does                           |
| --------- | ---------------------- | -------------------------------------- |
| root      | `npm run dev`          | Run backend and frontend together      |
| backend   | `npm run dev`          | Start the API with auto-reload         |
| backend   | `npm run db:generate`  | Generate a migration from schema changes |
| backend   | `npm run db:migrate`   | Apply migrations                       |
| backend   | `npm run db:seed-demo` | Seed demo data                         |
| frontend  | `npm run dev`          | Start the Vite dev server              |
| frontend  | `npm run build`        | Type-check and build for production    |
| frontend  | `npm run lint`         | Run ESLint                             |

## Pages

| Route            | Page                   |
| ---------------- | ---------------------- |
| `/login`, `/register` | Sign in / create account |
| `/`              | Dashboard              |
| `/tasks`         | Tasks                  |
| `/documents`     | Documents & Renewals   |
| `/debts`         | Debts & Payments       |
| `/personal-care` | Personal Care          |
| `/medicines`     | Medicines              |
| `/food`          | Food & Groceries       |
| `/reminders`     | Personal Reminders     |
| `/settings`      | Settings               |

![GoTrackAll Dashboard](screenshots/dashboard-readme.png)