'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Ban, LogOut } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import type { Role } from '@/lib/types';

export function AuthGuard({
    children,
    roles,
}: {
    children: ReactNode;
    roles?: Role[];
}) {
    const { user, isAuthenticated, loading, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;
        if (!isAuthenticated || !user) {
            const target =
                typeof window !== 'undefined'
                    ? window.location.pathname + window.location.search
                    : '/';
            router.replace(`/login?redirect=${encodeURIComponent(target)}`);
            return;
        }
        if (user.status === 'blocked') return;
        if (roles && !roles.includes(user.role)) {
            router.replace('/unauthorized');
        }
    }, [loading, isAuthenticated, user, roles, router]);

    if (loading) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-primary" />
                <p className="text-sm font-medium text-muted">
                    Restoring your session…
                </p>
            </div>
        );
    }

    if (!isAuthenticated || !user) return null;

    if (user.status === 'blocked') {
        return (
            <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                    <Ban size={28} />
                </div>
                <h1 className="mt-6 font-display text-3xl font-bold">
                    Account suspended
                </h1>
                <p className="section-lead mt-3 text-center">
                    Your account has been blocked by an administrator. Purchasing,
                    selling, uploads, and dashboard access are unavailable until you
                    are unblocked.
                </p>
                <button
                    type="button"
                    onClick={async () => {
                        await logout();
                        router.replace('/');
                    }}
                    className="btn btn-primary mt-7"
                >
                    <LogOut size={16} /> Sign Out
                </button>
            </div>
        );
    }

    if (roles && !roles.includes(user.role)) return null;

    return <>{children}</>;
}
