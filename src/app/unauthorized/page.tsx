import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';

export default function UnauthorizedPage() {
    return (
        <PublicShell>
            <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                    <ShieldAlert size={28} />
                </div>
                <span className="section-eyebrow mt-6">Error 403</span>
                <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">
                    You don&apos;t have access here
                </h1>
                <p className="section-lead mt-4 text-center">
                    Your current role doesn&apos;t permit access to this area. If you
                    believe this is a mistake, contact the platform admin.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link href="/" className="btn btn-primary">
                        Go Home
                    </Link>
                    <Link href="/login" className="btn btn-outline">
                        Switch Account
                    </Link>
                </div>
            </div>
        </PublicShell>
    );
}
