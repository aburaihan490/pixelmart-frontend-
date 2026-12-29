import Link from 'next/link';
import { AlertCircle, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STATUS_COLORS } from '@/lib/constants';
import type { ReactNode } from 'react';

export function SectionHeading({
    eyebrow,
    title,
    description,
    action,
    align = 'left',
}: {
    eyebrow?: string;
    title: string;
    description?: string;
    action?: ReactNode;
    align?: 'left' | 'center';
}) {
    return (
        <div
            className={cn(
                'flex flex-col gap-4 md:flex-row md:items-end md:justify-between',
                align === 'center' && 'items-center text-center md:flex-col',
            )}
        >
            <div className={cn(align === 'center' && 'flex flex-col items-center')}>
                {eyebrow && <p className="section-eyebrow mb-2">{eyebrow}</p>}
                <h2 className="section-title">{title}</h2>
                {description && (
                    <p className="section-lead mt-3">{description}</p>
                )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}

export function StatusBadge({
    status,
    className,
}: {
    status?: string;
    className?: string;
}) {
    const normalized = (status || 'pending').toLowerCase();
    return (
        <span
            className={cn(
                'badge',
                STATUS_COLORS[normalized] || 'bg-slate-50 text-slate-600',
                className,
            )}
        >
            {normalized}
        </span>
    );
}

export function StarRating({
    value,
    size = 14,
    showValue = false,
}: {
    value: number;
    size?: number;
    showValue?: boolean;
}) {
    const rounded = Math.round(value * 2) / 2;
    return (
        <span className="inline-flex items-center gap-1" aria-label={`Rating ${value} out of 5`}>
            <span className="inline-flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((index) => (
                    <Star
                        key={index}
                        size={size}
                        className={cn(
                            index <= rounded
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-transparent text-slate-300',
                        )}
                    />
                ))}
            </span>
            {showValue && (
                <span className="text-xs font-semibold text-ink">{value.toFixed(1)}</span>
            )}
        </span>
    );
}

export function EmptyState({
    title,
    description,
    actionHref,
    actionLabel,
    icon,
}: {
    title: string;
    description?: string;
    actionHref?: string;
    actionLabel?: string;
    icon?: ReactNode;
}) {
    return (
        <div className="card-surface flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-soft text-muted">
                {icon || <AlertCircle size={24} />}
            </div>
            <h3 className="font-display text-lg font-bold text-ink-strong">{title}</h3>
            {description && (
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                    {description}
                </p>
            )}
            {actionHref && actionLabel && (
                <Link href={actionHref} className="btn btn-primary mt-6">
                    {actionLabel}
                </Link>
            )}
        </div>
    );
}

export function PageHeader({
    eyebrow,
    title,
    description,
    action,
}: {
    eyebrow?: string;
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-4 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div>
                {eyebrow && <p className="section-eyebrow mb-2">{eyebrow}</p>}
                <h1 className="font-display text-3xl font-bold tracking-tight text-ink-strong sm:text-4xl">
                    {title}
                </h1>
                {description && <p className="section-lead mt-2">{description}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}

export function StatCard({
    label,
    value,
    hint,
    icon,
    tone = 'default',
}: {
    label: string;
    value: string | number;
    hint?: string;
    icon?: ReactNode;
    tone?: 'default' | 'primary' | 'accent' | 'success';
}) {
    return (
        <div className="card-surface p-5">
            <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {label}
                </p>
                {icon && (
                    <span
                        className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                            tone === 'primary' && 'bg-primary-soft text-primary',
                            tone === 'accent' && 'bg-accent-soft text-accent',
                            tone === 'success' && 'bg-emerald-50 text-emerald-600',
                            tone === 'default' && 'bg-surface-soft text-ink',
                        )}
                    >
                        {icon}
                    </span>
                )}
            </div>
            <p className="mt-3 font-display text-2xl font-bold tracking-tight text-ink-strong">
                {value}
            </p>
            {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
        </div>
    );
}

export function Pagination({
    page,
    totalPages,
    onChange,
}: {
    page: number;
    totalPages: number;
    onChange: (page: number) => void;
}) {
    if (totalPages <= 1) return null;
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
        (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
    );
    return (
        <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
            <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page <= 1}
                onClick={() => onChange(page - 1)}
            >
                Previous
            </button>
            {pages.map((p, index) => (
                <span key={p} className="flex items-center gap-2">
                    {index > 0 && pages[index - 1] < p - 1 && (
                        <span className="text-muted">…</span>
                    )}
                    <button
                        type="button"
                        onClick={() => onChange(p)}
                        className={cn(
                            'btn btn-sm min-w-9',
                            p === page ? 'btn-primary' : 'btn-outline',
                        )}
                        aria-current={p === page ? 'page' : undefined}
                    >
                        {p}
                    </button>
                </span>
            ))}
            <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page >= totalPages}
                onClick={() => onChange(page + 1)}
            >
                Next
            </button>
        </nav>
    );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="card-surface overflow-hidden">
                    <div className="aspect-[4/3] animate-pulse bg-surface-soft" />
                    <div className="space-y-3 p-5">
                        <div className="h-3 w-20 animate-pulse rounded bg-surface-soft" />
                        <div className="h-5 w-3/4 animate-pulse rounded bg-surface-soft" />
                        <div className="h-4 w-1/2 animate-pulse rounded bg-surface-soft" />
                        <div className="h-10 w-full animate-pulse rounded-xl bg-surface-soft" />
                    </div>
                </div>
            ))}
        </div>
    );
}
