// An error with an HTTP status code.
// Throw it from anywhere (services, middlewares); the error middleware turns it into a JSON response.
export class AppError extends Error {
  readonly status: number;
  readonly details: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.details = details;
  }
}

// Small helpers so code reads naturally, e.g. `throw notFound('Task not found')`
export const badRequest = (message = 'Bad request', details?: unknown) =>
  new AppError(400, message, details);

export const unauthorized = (message = 'Not authenticated') => new AppError(401, message);

export const forbidden = (message = 'Forbidden') => new AppError(403, message);

export const notFound = (message = 'Not found') => new AppError(404, message);

export const conflict = (message = 'Conflict') => new AppError(409, message);
