import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { appEventBus } from '@mf-poc/event-bus';
import type { DemoAuthUser } from '@mf-poc/shared-types';
import { AuthContext } from './context';

const DEMO_SESSION_KEY = 'mf_poc_demo_auth_user';

function readStoredDemoUser(): DemoAuthUser | null {
  try {
    const raw = sessionStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoAuthUser>;
    if (parsed && typeof parsed.username === 'string' && typeof parsed.id === 'string') {
      return parsed as DemoAuthUser;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Lightweight POC authentication provider.
 * NOTE: Stores a non-sensitive demo user object in sessionStorage for route protection
 * and refresh persistence across this POC only. Not suitable for production auth.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoAuthUser | null>(() => readStoredDemoUser());

  const login = useCallback((nextUser: DemoAuthUser) => {
    setUser(nextUser);
    try {
      sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    try {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    appEventBus.emit('auth:logout', { reason: 'user-action' });
  }, []);

  useEffect(() => {
    const unsubscribeLogin = appEventBus.on('auth:login-success', (demoUser) => {
      login(demoUser);
    });
    return () => {
      unsubscribeLogin();
    };
  }, [login]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      logout,
    }),
    [user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
