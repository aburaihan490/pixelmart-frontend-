'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, PageHeader, StatusBadge } from '@/components/ui/Common';
import { Modal } from '@/components/ui/Modal';
import { sellerApi, unwrapList } from '@/lib/api';
import type { SellerApplication } from '@/lib/types';
import { formatDate, getPopulated } from '@/lib/utils';
import type { AuthUser } from '@/lib/types';

export default function AdminSellersPage() {
    const [applications, setApplications] = useState<SellerApplication[]>([]);
    const [loading, setLoading] = useState(true);
    const [rejecting, setRejecting] = useState<SellerApplication | null>(null);
    const [reason, setReason] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await sellerApi.applications();
            setApplications(unwrapList(data).items);
        } catch {
            setApplications([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void Promise.resolve().then(load);
    }, [load]);

    const approve = async (id: string) => {
        try {
            await sellerApi.approveApplication(id);
            toast.success('Application approved — role updated to Seller');
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Approval failed');
        }
    };

    const reject = async () => {
        if (!rejecting || reason.trim().length < 3) {
            toast.error('Please provide a rejection reason (3+ characters)');
            return;
        }
        try {
            await sellerApi.rejectApplication(rejecting._id, reason.trim());
            toast.success('Application rejected');
            setRejecting(null);
            setReason('');
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Rejection failed');
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Admin" title="Seller Applications" description="Review store applications. Approval automatically promotes the user to Seller." />
            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl bg-surface-soft" />
            ) : applications.length === 0 ? (
                <EmptyState title="No seller applications" description="Applications submitted by buyers will appear here." />
            ) : (
                <div className="grid gap-4">
                    {applications.map((app) => {
                        const applicant = getPopulated<AuthUser>(app.user);
                        return (
                            <article key={app._id} className="card-surface p-6">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <h2 className="font-display text-lg font-bold">{app.shopName}</h2>
                                        <p className="mt-0.5 text-xs text-muted">
                                            {applicant?.name || 'Applicant'} · {applicant?.email || ''} · {formatDate(app.createdAt)}
                                        </p>
                                    </div>
                                    <StatusBadge status={app.status} />
                                </div>
                                <p className="mt-4 text-sm leading-relaxed text-ink">{app.description}</p>
                                <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
                                    <span>Phone: {app.phone}</span>
                                    <span>Address: {app.address}</span>
                                </div>
                                {app.rejectionReason && (
                                    <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">Reason: {app.rejectionReason}</p>
                                )}
                                {app.status === 'pending' && (
                                    <div className="mt-5 flex gap-2">
                                        <button type="button" className="btn btn-primary btn-sm" onClick={() => void approve(app._id)}>
                                            <Check size={15} /> Approve
                                        </button>
                                        <button type="button" className="btn btn-danger btn-sm" onClick={() => { setRejecting(app); setReason(''); }}>
                                            <X size={15} /> Reject
                                        </button>
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}

            <Modal open={Boolean(rejecting)} onClose={() => setRejecting(null)} title={`Reject ${rejecting?.shopName || 'Application'}`}>
                <div className="space-y-4">
                    <p className="text-sm text-muted">Provide a clear reason visible to the applicant.</p>
                    <textarea rows={3} className="field-input resize-y" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why is this application being rejected?" />
                    <button type="button" className="btn btn-danger" onClick={() => void reject()}>Confirm Rejection</button>
                </div>
            </Modal>
        </div>
    );
}
