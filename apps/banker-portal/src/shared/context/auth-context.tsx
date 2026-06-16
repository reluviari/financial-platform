import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { API_BASE } from '../api/config';

type AuthState = {
  token: string | null;
  bankerId: string | null;
  correlationId: string;
};

type AuthContextValue = AuthState & {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  authHeaders: () => HeadersInit;
  refreshCorrelationId: () => string;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function newCorrelationId(): string {
  return crypto.randomUUID();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [bankerId, setBankerId] = useState<string | null>(null);
  const [correlationId, setCorrelationId] = useState(newCorrelationId);

  const login = useCallback(async (email: string, password: string) => {
    const corr = newCorrelationId();
    setCorrelationId(corr);
    const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-correlation-id': corr,
      },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as { accessToken?: string; bankerId?: string; message?: string };
    if (!res.ok) throw new Error(data.message ?? 'Falha no login');
    if (!data.accessToken || !data.bankerId) throw new Error('Resposta de login inválida');
    setToken(data.accessToken);
    setBankerId(data.bankerId);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setBankerId(null);
    setCorrelationId(newCorrelationId());
  }, []);

  const authHeaders = useCallback((): HeadersInit => {
    return {
      'Content-Type': 'application/json',
      'x-correlation-id': correlationId,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }, [correlationId, token]);

  const refreshCorrelationId = useCallback(() => {
    const next = newCorrelationId();
    setCorrelationId(next);
    return next;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      bankerId,
      correlationId,
      isAuthenticated: Boolean(token && bankerId),
      login,
      logout,
      authHeaders,
      refreshCorrelationId,
    }),
    [token, bankerId, correlationId, login, logout, authHeaders, refreshCorrelationId],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
