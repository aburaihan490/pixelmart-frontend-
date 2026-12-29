'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { BadgeCheck, CheckCircle2, Clock3, Store, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHeader, StatusBadge } from '@/components/ui/Common';
import { useAuth } from '@/components/providers/AuthProvider';
import { sellerApi } from '@/lib/api';
import type { SellerApplication } from '@/lib/types';
import { dashboardPathFor, formatDate } from '@/lib/utils';

function BecomeSellerContent() {
    const { user, refresh } = useAuth();
    const [application, setApplication] = useState<SellerApplication | null>(null);
    const [, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        shopName: '',
        description: '',
        phone: '',
        address: '',
        documents: '',
    });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await sellerApi.application();
            setApplication(data || null);
        } catch {
            setApplication(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void Promise.resolve().then(load);
    }, [load]);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (form.shopName.trim().length < 2 || form.description.trim().length < 10) {
            toast.error('Please provide a shop name and description (10+ characters)');
            return;
        }
        setSubmitting(true);
        try {
            await sellerApi.apply({
                shopName: form.shopName.trim(),
                description: form.description.trim(),
                phone: form.phone.trim(),
                address: form.address.trim(),
                documents: form.documents
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
            });
            toast.success('Seller application submitted for admin review');
            await load();
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : 'Could not submit application',
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="container-page py-12 md:py-16">
            <PageHeader
                eyebrow="Creator Onboarding"
                title="Become a Seller"
                description="Share your store and start publishing digital assets. An admin reviews every application before approval."
            />

            <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="card-surface p-7">
                    {user?.role === 'seller' || user?.role === 'admin' ? (
                        <div className="text-center py-8">
                            <BadgeCheck size={40} className="mx-auto text-emerald-600" />
                            <h2 className="mt-4 font-display text-xl font-bold">
                                You already have creator access
                            </h2>
                            <p className="mt-2 text-sm text-muted">
                                Manage your listings and sales from your dashboard.
                            </p>
                            <Link
                                href={dashboardPathFor(user.role)}
                                className="btn btn-primary mt-6"
                            >
                                Go to Dashboard
                            </Link>
                        </div>
                    ) : application ? (
                        <div>
                            <h2 className="font-display text-xl font-bold">
                                Application Status
                            </h2>
                            <div className="mt-5 rounded-xl border border-line bg-surface-soft/60 p-5">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        {application.status === 'approved' ? (
                                            <CheckCircle2 size={20} className="text-emerald-600" />
                                        ) : application.status === 'rejected' ? (
                                            <XCircle size={20} className="text-rose-600" />
                                        ) : (
                                            <Clock3 size={20} className="text-amber-600" />
                                        )}
                                        <p className="font-display font-bold">
                                            {application.shopName}
                                        </p>
                                    </div>
                                    <StatusBadge status={application.status} />
                                </div>
                                <p className="mt-3 text-sm leading-relaxed text-muted">
                                    {application.description}
                                </p>
                                <p className="mt-3 text-xs text-muted">
                                    Submitted {formatDate(application.createdAt)} ·{' '}
                                    {application.phone} · {application.address}
                                </p>
                                {application.rejectionReason && (
                                    <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                                        Admin reason: {application.rejectionReason}
                                    </p>
                                )}
                                {application.status === 'approved' && (
                                    <button
                                        type="button"
                                        onClick={() => void refresh()}
                                        className="btn btn-primary btn-sm mt-5"
                                    >
                                        Refresh Role &amp; Open Seller Dashboard
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={submit} className="space-y-5">
                            <div className="flex items-center gap-2.5">
                                <Store size={20} className="text-primary" />
                                <h2 className="font-display text-xl font-bold">
                                    Submit Seller Application
                                </h2>
                            </div>
                            <div>
                                <label className="field-label" htmlFor="seller-shop">
                                    Store name
                                </label>
                                <input
                                    id="seller-shop"
                                    required
                                    minLength={2}
                                    className="field-input"
                                    value={form.shopName}
                                    onChange={(e) =>
                                        setForm((f) => ({ ...f, shopName: e.target.value }))
                                    }
                                    placeholder="Northstar Design Co."
                                />
                            </div>
                            <div>
                                <label className="field-label" htmlFor="seller-desc">
                                    Store description
                                </label>
                                <textarea
                                    id="seller-desc"
                                    required
                                    minLength={10}
                                    rows={4}
                                    className="field-input resize-y"
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm((f) => ({ ...f, description: e.target.value }))
                                    }
                                    placeholder="What kind of digital products will you publish?"
                                />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="field-label" htmlFor="seller-phone">
                                        Contact phone
                                    </label>
                                    <input
                                        id="seller-phone"
                                        required
                                        className="field-input"
                                        value={form.phone}
                                        onChange={(e) =>
                                            setForm((f) => ({ ...f, phone: e.target.value }))
                                        }
                                        placeholder="+880 1XXX-XXXXXX"
                                    />
                                </div>
                                <div>
                                    <label className="field-label" htmlFor="seller-address">
                                        Business address
                                    </label>
                                    <input
                                        id="seller-address"
                                        required
                                        className="field-input"
                                        value={form.address}
                                        onChange={(e) =>
                                            setForm((f) => ({ ...f, address: e.target.value }))
                                        }
                                        placeholder="City, Country"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="field-label" htmlFor="seller-docs">
                                    Portfolio / supporting links (one per line, optional)
                                </label>
                                <textarea
                                    id="seller-docs"
                                    rows={2}
                                    className="field-input resize-y"
                                    value={form.documents}
                                    onChange={(e) =>
                                        setForm((f) => ({ ...f, documents: e.target.value }))
                                    }
                                    placeholder="https://yourportfolio.com"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="btn btn-primary"
                            >
                                {submitting ? 'Submitting…' : 'Submit Application'}
                            </button>
                        </form>
                    )}
                </div>

                <aside className="space-y-4">
                    <div className="card-surface p-6">
                        <h3 className="font-display text-base font-bold">
                            How approval works
                        </h3>
                        <ol className="mt-4 space-y-4 text-sm text-muted">
                            {[
                                'Submit your store details and contact information.',
                                'An admin reviews your application from the Admin Dashboard.',
                                'On approval, your account role automatically becomes Seller.',
                                'Publish products for admin review and keep 90% of each sale.',
                            ].map((step, i) => (
                                <li key={step} className="flex gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                                        {i + 1}
                                    </span>
                                    <span>{step}</span>
                                </li>
                            ))}
                        </ol>
                    </div>
                    <div className="card-surface bg-ink-strong p-6 text-white">
                        <p className="font-display text-lg font-bold !text-white">
                            10% platform fee
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-300">
                            You keep 90% of every verified product sale. No listing
                            fees, no monthly subscription.
                        </p>
                    </div>
                </aside>
            </div>
        </div>
    );
}

export default function BecomeSellerPage() {
    return (
        <PublicShell>
            <AuthGuard>
                <BecomeSellerContent />
            </AuthGuard>
        </PublicShell>
    );
}
