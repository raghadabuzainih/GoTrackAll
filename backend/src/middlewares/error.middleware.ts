import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/app-error.js';

/** Runs when no route matched the request. */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Turns every error into a JSON response: { error: { message, details? } }
 * Express recognizes this as an error handler because it has 4 parameters.
 */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  // Our own errors (thrown with AppError / notFound() / badRequest() ...)
  if (err instanceof AppError) {
    res.status(err.status).json({
      error: { message: err.message, ...(err.details !== undefined && { details: err.details }) },
    });
    return;
  }

  // Errors from express.json(): invalid JSON body (400) or body too large (413)
  if (isClientHttpError(err)) {
    const message = err.type === 'entity.parse.failed' ? 'Request body is not valid JSON' : err.message;
    res.status(err.status).json({ error: { message } });
    return;
  }

  // Anything else is a bug: log the details on the server, never send them to the client
  console.error(err);
  res.status(500).json({ error: { message: 'Internal server error' } });
}

type ClientHttpError = { status: number; message: string; type?: string };

function isClientHttpError(err: unknown): err is ClientHttpError {
  if (typeof err !== 'object' || err === null || !('status' in err)) {
    return false;
  }
  const status = (err as { status: unknown }).status;
  return typeof status === 'number' && status >= 400 && status < 500;
}
