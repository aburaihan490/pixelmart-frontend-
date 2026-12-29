'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';
import { authClient } from '@/lib/auth.client';
import { setBackendToken } from '@/lib/api';
import type { AuthUser } from '@/lib/types';

interface AuthContextValue {
    user: AuthUser | null;
    token: string | null;
    loading: boolean;
    isAuthenticated: boolean;
    isBlocked: boolean;
    refresh: () => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
    user: null,
    token: null,
    loading: true,
    isAuthenticated: false,
    isBlocked: false,
    refresh: async () => {},
    logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { data: session, isPending } = authClient.useSession();
    const [user, setUser] = useState<AuthUser | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const loadBackendSession = useCallback(async () => {
        try {
            const res = await fetch('/api/backend-token', {
                credentials: 'include',
                cache: 'no-store',
            });
            if (!res.ok) {
                setBackendToken(null);
                setToken(null);
                setUser(null);
                return;
            }
            const payload = (await res.json()) as {
                authenticated?: boolean;
                token?: string | null;
                user?: AuthUser | null;
            };
            setBackendToken(payload.token ?? null);
            setToken(payload.token ?? null);
            setUser(payload.authenticated ? (payload.user ?? null) : null);
        } catch {
            setBackendToken(null);
            setToken(null);
            setUser(null);
        }
    }, []);

    useEffect(() => {
        if (isPending) return;
        let active = true;
        (async () => {
            if (!session?.user) {
                if (active) {
                    setBackendToken(null);
                    setToken(null);
                    setUser(null);
                    setLoading(false);
                }
                return;
            }
            await loadBackendSession();
            if (active) setLoading(false);
        })();
        return () => {
            active = false;
        };
    }, [session?.user?.id, isPending, loadBackendSession]);

    // Re-validate once on mount so reloads on private routes never flake.
    useEffect(() => {
        if (isPending) return;
        if (session?.user) void loadBackendSession();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const logout = useCallback(async () => {
        try {
            await authClient.signOut();
        } finally {
            setBackendToken(null);
            setToken(null);
            setUser(null);
        }
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            token,
            loading: loading || isPending,
            isAuthenticated: Boolean(user && token),
            isBlocked: user?.status === 'blocked',
            refresh: loadBackendSession,
            logout,
        }),
        [user, token, loading, isPending, loadBackendSession, logout],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    return useContext(AuthContext);
}
