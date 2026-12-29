'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { dashboardPathFor } from '@/lib/utils';

export default function DashboardIndexPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (loading || !user) return;
        router.replace(dashboardPathFor(user.role));
    }, [loading, user, router]);

    return (
        <div className="flex min-h-[40vh] items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-line border-t-primary" />
        </div>
    );
}
