import { createContext, useContext } from 'react';
import type { LoginInput, RegisterInput, User } from '../types/api';

export type AuthContextValue = {
  /** The logged-in user, or null when logged out */
  user: User | null;
  /** True only while checking the session when the app first opens */
  loading: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  /** Replace the stored user, e.g. after editing the profile */
  setUser: (user: User) => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

/** Use in any component: const { user, logout } = useAuth(); */
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return value;
}
