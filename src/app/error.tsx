'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error('PixelMart route error:', error);
    }, [error]);

    return (
        <PublicShell>
            <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                    <AlertTriangle size={28} />
                </div>
                <h1 className="mt-6 font-display text-3xl font-bold tracking-tight">
                    Something went wrong
                </h1>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                    We hit an unexpected issue while loading this page. Try again —
                    your session and cart are safe.
                </p>
                <button type="button" onClick={reset} className="btn btn-primary mt-7">
                    <RefreshCw size={16} /> Try Again
                </button>
            </div>
        </PublicShell>
    );
}
