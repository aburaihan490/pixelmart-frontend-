import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({
    className,
    compact = false,
}: {
    className?: string;
    compact?: boolean;
}) {
    return (
        <Link
            href="/"
            className={cn('inline-flex items-center gap-2.5 group', className)}
            aria-label="PixelMart home"
        >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-ink-strong text-white shadow-sm transition-transform group-hover:-rotate-6">
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    aria-hidden="true"
                >
                    <rect x="3" y="3" width="7" height="7" rx="1.5" fill="#FF6B4A" />
                    <rect x="14" y="3" width="7" height="7" rx="1.5" fill="#FFFFFF" />
                    <rect x="3" y="14" width="7" height="7" rx="1.5" fill="#818CF8" />
                    <rect x="14" y="14" width="7" height="7" rx="1.5" fill="#FFFFFF" opacity="0.55" />
                </svg>
            </span>
            {!compact && (
                <span className="font-display text-lg font-bold tracking-tight text-ink-strong">
                    Pixel<span className="text-primary">Mart</span>
                </span>
            )}
        </Link>
    );
}

/** Official X (formerly Twitter) rebrand mark — not the legacy bird. */
export function XIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    );
}
