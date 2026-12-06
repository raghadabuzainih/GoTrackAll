import express from "express"
import { env } from './config/env.js';
import cookieParser from "cookie-parser";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import cors from "cors"
import { authRouter } from "./modules/auth/auth.routes.js";
import { usersRouter } from "./modules/users/users.routes.js";
import { tasksRouter } from "./modules/tasks/tasks.routes.js";
import { documentsRouter } from "./modules/documents/documents.routes.js";
import { debtsRouter } from "./modules/debts/debts.routes.js";
import { personalCareRouter } from "./modules/personal-care/personal-care.routes.js";
import { medicinesRouter } from "./modules/medicines/medicines.routes.js";
import { foodRouter } from "./modules/food/food.routes.js";
import { remindersRouter } from "./modules/personal-reminders/personal-reminders.routes.js";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes.js";
import { notificationsRouter } from "./modules/notifications/notifications.routes.js";
import { startReminderJob } from "./modules/notifications/reminder.job.js";

const app = express();

app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/documents', documentsRouter);
app.use('/api/debts', debtsRouter);
app.use('/api/personal-care', personalCareRouter);
app.use('/api/medicines', medicinesRouter);
app.use('/api/food', foodRouter);
app.use('/api/reminders', remindersRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/notifications', notificationsRouter);

//Unknown routes and errors (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.PORT, (error) => {
  if (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
  console.log(`GoTrackAll API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

// Creates notifications every minute
startReminderJob();