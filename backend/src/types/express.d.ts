// Adds `req.user` to Express's Request type.
// It is set by the requireAuth middleware on protected routes.

export type AuthUser = {
  id: string;
  timezone: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
