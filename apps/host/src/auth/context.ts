import { createContext } from 'react';
import type { DemoAuthUser } from '@mf-poc/shared-types';

export interface AuthContextValue {
  user: DemoAuthUser | null;
  isAuthenticated: boolean;
  login: (user: DemoAuthUser) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
