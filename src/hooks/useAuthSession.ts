import { useCallback, useEffect, useState } from 'react';

export type AuthStatus = 'checking' | 'locked' | 'authenticated';
export type AuthErrorCode =
  | 'INVALID_KEY'
  | 'KEY_REQUIRED'
  | 'AUTH_NOT_CONFIGURED'
  | 'NETWORK_ERROR'
  | null;

interface AuthSessionState {
  status: AuthStatus;
  configured: boolean;
  error: AuthErrorCode;
  submitting: boolean;
}

export function useAuthSession() {
  const [auth, setAuth] = useState<AuthSessionState>({
    status: 'checking',
    configured: true,
    error: null,
    submitting: false,
  });

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/session', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) {
        setAuth({ status: 'locked', configured: true, error: 'NETWORK_ERROR', submitting: false });
        return;
      }
      const data = (await res.json()) as { authenticated?: boolean; configured?: boolean };
      const configured = data.configured !== false;
      setAuth({
        status: data.authenticated ? 'authenticated' : 'locked',
        configured,
        error: configured ? null : 'AUTH_NOT_CONFIGURED',
        submitting: false,
      });
    } catch {
      setAuth({ status: 'locked', configured: true, error: 'NETWORK_ERROR', submitting: false });
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const login = useCallback(async (rawKey: string): Promise<boolean> => {
    const key = rawKey.trim();
    if (!key) {
      setAuth((prev) => ({ ...prev, error: 'KEY_REQUIRED' }));
      return false;
    }

    setAuth((prev) => ({ ...prev, submitting: true, error: null }));

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean;
        error?: string;
      };

      if (res.ok && data.authenticated) {
        setAuth({ status: 'authenticated', configured: true, error: null, submitting: false });
        return true;
      }

      const errorCode: AuthErrorCode =
        data.error === 'AUTH_NOT_CONFIGURED'
          ? 'AUTH_NOT_CONFIGURED'
          : data.error === 'KEY_REQUIRED'
            ? 'KEY_REQUIRED'
            : res.status === 401
              ? 'INVALID_KEY'
              : 'NETWORK_ERROR';

      setAuth({
        status: 'locked',
        configured: errorCode !== 'AUTH_NOT_CONFIGURED',
        error: errorCode,
        submitting: false,
      });
      return false;
    } catch {
      setAuth({ status: 'locked', configured: true, error: 'NETWORK_ERROR', submitting: false });
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } catch {
      // Even if logout call fails, lock the UI locally.
    }
    setAuth((prev) => ({ ...prev, status: 'locked', error: null, submitting: false }));
  }, []);

  const clearError = useCallback(() => {
    setAuth((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    ...auth,
    login,
    logout,
    clearError,
    recheck: checkSession,
  };
}
