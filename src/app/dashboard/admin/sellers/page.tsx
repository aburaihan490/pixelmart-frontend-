'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, PageHeader, StatusBadge } from '@/components/ui/Common';
import { Modal } from '@/components/ui/Modal';
import { sellerApi, unwrapList } from '@/lib/api';
import type { AuthUser, SellerApplication } from '@/lib/types';
import { formatDate, getPopulated } from '@/lib/utils';

type StatusFilter = '' | 'pending' | 'approved' | 'rejected';

export default function AdminSellersPage() {
    const [applications, setApplications] = useState<SellerApplication[]>([]);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [busyId, setBusyId] = useState<string | null>(null);
    const [rejecting, setRejecting] = useState<SellerApplication | null>(null);
    const [reason, setReason] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await sellerApi.applications();
            setApplications(unwrapList(data).items);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to load seller applications',
            );
            setApplications([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void Promise.resolve().then(load);
    }, [load]);

    const approve = async (id: string) => {
        setBusyId(id);
        try {
            await sellerApi.approveApplication(id);
            toast.success('Application approved — role updated to Seller');
            await load();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : 'Approval failed',
            );
        } finally {
            setBusyId(null);
        }
    };

    const reject = async () => {
        if (!rejecting || reason.trim().length < 3) {
            toast.error('Please provide a rejection reason (3+ characters)');
            return;
        }
        setSubmitting(true);
        try {
            await sellerApi.rejectApplication(rejecting._id, reason.trim());
            toast.success('Application rejected');
            setRejecting(null);
            setReason('');
            await load();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : 'Rejection failed',
            );
        } finally {
            setSubmitting(false);
        }
    };

    const filtered = applications.filter((app) =>
        statusFilter ? app.status === statusFilter : true,
    );
    const pendingCount = applications.filter(
        (app) => app.status === 'pending',
    ).length;

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Admin"
                title="Seller Applications"
                description="Review store applications. Approval automatically promotes the user to Seller."
            />

            <div className="flex flex-wrap items-center gap-3">
                <select
                    className="field-input !w-auto !py-2 !text-xs"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                    aria-label="Filter applications by status"
                >
                    <option value="">All statuses</option>
                    {(['pending', 'approved', 'rejected'] as const).map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                </select>
                <span className="self-center text-xs text-muted">
                    {pendingCount} pending · {filtered.length} shown
                </span>
            </div>

            {loading ? (
                <div className="space-y-4">
                    {[1, 2].map((i) => (
                        <div
                            key={i}
                            className="h-44 animate-pulse rounded-2xl bg-surface-soft"
                        />
                    ))}
                </div>
            ) : error ? (
                <div className="card-surface flex flex-col items-center gap-4 p-10 text-center">
                    <p className="text-sm text-rose-600">{error}</p>
                    <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => void load()}
                    >
                        Retry
                    </button>
                </div>
            ) : filtered.length === 0 ? (
                <EmptyState
                    title="No seller applications"
                    description={
                        statusFilter
                            ? 'No applications match this status filter.'
                            : 'Applications submitted by buyers will appear here.'
                    }
                />
            ) : (
                <div className="grid gap-4">
                    {filtered.map((app) => {
                        const applicant = getPopulated<AuthUser>(app.user);
                        const reviewer = getPopulated<AuthUser>(app.reviewedBy);
                        const documents = (app.documents || []).filter((doc) =>
                            /^https?:\/\//i.test(doc),
                        );
                        const busy = busyId === app._id;

                        return (
                            <article key={app._id} className="card-surface p-6">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <h2 className="font-display text-lg font-bold">
                                            {app.shopName}
                                        </h2>
                                        <p className="mt-0.5 text-xs text-muted">
                                            {applicant?.name || 'Applicant'}
                                            {applicant?.email
                                                ? ` · ${applicant.email}`
                                                : ''}
                                            {app.shopSlug
                                                ? ` · /${app.shopSlug}`
                                                : ''}
                                        </p>
                                    </div>
                                    <StatusBadge status={app.status} />
                                </div>

                                <p className="mt-4 text-sm leading-relaxed text-ink">
                                    {app.description}
                                </p>

                                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                                    {app.phone && <span>Phone: {app.phone}</span>}
                                    {app.address && (
                                        <span>Address: {app.address}</span>
                                    )}
                                    <span>
                                        Submitted: {formatDate(app.createdAt)}
                                    </span>
                                </div>

                                {documents.length > 0 && (
                                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                                        <span className="text-muted">
                                            Supporting links:
                                        </span>
                                        {documents.map((doc) => (
                                            <a
                                                key={doc}
                                                href={doc}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                                            >
                                                {doc}
                                                <ExternalLink size={12} />
                                            </a>
                                        ))}
                                    </div>
                                )}

                                {app.rejectionReason && (
                                    <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                                        Reason: {app.rejectionReason}
                                    </p>
                                )}

                                {reviewer?.name && (
                                    <p className="mt-3 text-xs text-muted">
                                        Reviewed by {reviewer.name}
                                        {app.reviewedAt
                                            ? ` on ${formatDate(app.reviewedAt)}`
                                            : ''}
                                    </p>
                                )}

                                {app.status === 'pending' && (
                                    <div className="mt-5 flex gap-2">
                                        <button
                                            type="button"
                                            disabled={busy}
                                            className="btn btn-primary btn-sm disabled:opacity-60"
                                            onClick={() => void approve(app._id)}
                                        >
                                            <Check size={15} />{' '}
                                            {busy ? 'Approving…' : 'Approve'}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busy}
                                            className="btn btn-danger btn-sm disabled:opacity-60"
                                            onClick={() => {
                                                setRejecting(app);
                                                setReason('');
                                            }}
                                        >
                                            <X size={15} /> Reject
                                        </button>
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}

            <Modal
                open={Boolean(rejecting)}
                onClose={() => !submitting && setRejecting(null)}
                title={`Reject ${rejecting?.shopName || 'Application'}`}
            >
                <div className="space-y-4">
                    <p className="text-sm text-muted">
                        Provide a clear reason visible to the applicant.
                    </p>
                    <textarea
                        rows={3}
                        className="field-input resize-y"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Why is this application being rejected?"
                    />
                    <button
                        type="button"
                        disabled={submitting}
                        className="btn btn-danger disabled:opacity-60"
                        onClick={() => void reject()}
                    >
                        {submitting ? 'Rejecting…' : 'Confirm Rejection'}
                    </button>
                </div>
            </Modal>
        </div>
    );
}
