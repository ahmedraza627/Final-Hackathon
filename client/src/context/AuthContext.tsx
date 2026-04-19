import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, getStoredAccessToken, setStoredAccessToken } from '../api/client';
import type { ApiSuccess } from '../api/types';

type AuthContextValue = {
  accessToken: string | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    communityRole?: 'need_help' | 'can_help' | 'both';
  }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(() => getStoredAccessToken());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const stored = getStoredAccessToken();
      if (stored) {
        if (!cancelled) {
          setAccessToken(stored);
        }
        setReady(true);
        return;
      }

      try {
        const res = await api.post<ApiSuccess<{ accessToken: string }>>('/v1/auth/refresh', {}, { skipAuth: true });
        const next = res.data.data.accessToken;
        setStoredAccessToken(next);
        if (!cancelled) {
          setAccessToken(next);
        }
      } catch {
        setStoredAccessToken(null);
        if (!cancelled) {
          setAccessToken(null);
        }
      } finally {
        if (!cancelled) {
          setReady(true);
        }
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<ApiSuccess<{ accessToken: string }>>(
      '/v1/auth/login',
      { email, password },
      { skipAuth: true }
    );
    const next = res.data.data.accessToken;
    setStoredAccessToken(next);
    setAccessToken(next);
  }, []);

  const register = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      communityRole?: 'need_help' | 'can_help' | 'both';
    }) => {
      const res = await api.post<ApiSuccess<{ accessToken: string }>>('/v1/auth/register', input, {
        skipAuth: true,
      });
      const next = res.data.data.accessToken;
      setStoredAccessToken(next);
      setAccessToken(next);
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/v1/auth/logout', {});
    } catch {
      // still clear client session
    }
    setStoredAccessToken(null);
    setAccessToken(null);
  }, []);

  const value = useMemo(
    () => ({
      accessToken,
      ready,
      login,
      register,
      logout,
    }),
    [accessToken, ready, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
