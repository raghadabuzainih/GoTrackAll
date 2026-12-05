import express from "express"
import { env } from './config/env.js';
import cookieParser from "cookie-parser";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import cors from "cors"
import { authRouter } from "./modules/auth/auth.routes.js";
import { tasksRouter } from "./modules/tasks/tasks.routes.js";

const app = express();

app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));

app.use('/api/auth', authRouter);
app.use('/api/tasks', tasksRouter);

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