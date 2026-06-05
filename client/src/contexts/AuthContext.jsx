import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS, OWNER_ROLES } from '@/lib/constants';
import { authService } from '@/services/auth.service';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USER);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  const persistSession = useCallback((session) => {
    if (session.accessToken) {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.accessToken);
    }
    if (session.refreshToken) {
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, session.refreshToken);
    }
    if (session.user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(session.user));
      setUser(session.user);
    }
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setUser(null);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { data } = await authService.login(credentials);
      persistSession(data);
      return data.user;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    try {
      await authService.logout(refreshToken);
    } catch {
      /* ignore */
    }
    clearSession();
  }, [clearSession]);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (!token) {
      setLoading(false);
      setInitialized(true);
      return;
    }
    try {
      const { data } = await authService.getProfile();
      if (data) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data));
        setUser(data);
      }
    } catch {
      clearSession();
    } finally {
      setLoading(false);
      setInitialized(true);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    const onLogout = () => clearSession();
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, [clearSession]);

  const updatePreferences = useCallback(
    async (prefs) => {
      const { data } = await authService.updatePreferences(prefs);
      if (data) {
        const merged = { ...user, ...data };
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(merged));
        setUser(merged);
      }
      return data;
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      initialized,
      isAuthenticated: !!user,
      isOwner: user ? OWNER_ROLES.includes(user.role) : false,
      isWorker: user?.role === 'WORKER',
      isCustomer: user?.role === 'CUSTOMER',
      login,
      logout,
      refreshProfile,
      updatePreferences,
    }),
    [user, loading, initialized, login, logout, refreshProfile, updatePreferences]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
