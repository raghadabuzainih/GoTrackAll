import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/auth-context';
import { FullPageSpinner } from './FullPageSpinner';

/** Wraps pages that need a logged-in user. Logged-out visitors are sent to /login. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <FullPageSpinner />;
  }
  if (!user) {
    // Remember where they wanted to go, so login can bring them back there
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

/**
 * Wraps /login and /register. Logged-in users are sent on: to the page they originally
 * wanted (remembered by ProtectedRoute), or the dashboard. This also runs right after
 * a successful login/registration, so those pages don't need to navigate themselves.
 */
export function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <FullPageSpinner />;
  }
  if (user) {
    const from = (location.state as { from?: string } | null)?.from ?? '/';
    return <Navigate to={from} replace />;
  }
  return <Outlet />;
}
