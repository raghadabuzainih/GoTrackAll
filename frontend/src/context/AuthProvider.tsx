import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi } from '../api/auth.api';
import { setUnauthorizedHandler } from '../api/client';
import type { LoginInput, RegisterInput, User } from '../types/api';
import { AuthContext, type AuthContextValue } from './auth-context';

/**
 * Keeps track of who is logged in and shares it with the whole app.
 * The auth token itself is an httpOnly cookie: JavaScript never sees it,
 * so we ask the backend (/auth/me) who we are when the app opens.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // 1. When the app opens: is there a valid session cookie?
  useEffect(() => {
    authApi
      .me()
      .then(setUser)
      .catch(() => setUser(null)) // 401 = not logged in, that's fine
      .finally(() => setLoading(false));
  }, []);

  // 2. If any later request says "not authenticated", the session expired: forget the user
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    setUser(await authApi.login(input));
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    setUser(await authApi.register(input));
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      // Even if the request fails, the user should end up logged out on screen
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, register, logout, setUser }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
