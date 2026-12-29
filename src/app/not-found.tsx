import Link from 'next/link';
import { Compass } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';

export default function NotFound() {
    return (
        <PublicShell>
            <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
                <span className="section-eyebrow">Error 404</span>
                <h1 className="mt-3 font-display text-5xl font-bold tracking-tight text-ink-strong sm:text-6xl">
                    Page not found
                </h1>
                <p className="section-lead mt-4 text-center">
                    The asset or page you are looking for may have moved or no longer
                    exists. Let&apos;s get you back to exploring.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <Link href="/" className="btn btn-primary">
                        Back to Home
                    </Link>
                    <Link href="/explore-products" className="btn btn-outline">
                        <Compass size={16} /> Explore Products
                    </Link>
                </div>
            </div>
        </PublicShell>
    );
}
