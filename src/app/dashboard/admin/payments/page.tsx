'use client';

import { useCallback, useEffect, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { EmptyState, PageHeader, StatusBadge } from '@/components/ui/Common';
import { Modal } from '@/components/ui/Modal';
import { paymentApi, unwrapList } from '@/lib/api';
import type { AuthUser, Order, Payment } from '@/lib/types';
import { formatDateTime, formatPrice, getPopulated } from '@/lib/utils';

export default function AdminPaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState<Payment | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await paymentApi.allPayments({ limit: 100, status });
            let items = unwrapList(data).items;
            if (query.trim()) {
                const q = query.trim().toLowerCase();
                items = items.filter((p) =>
                    String(p.tranId || p._id).toLowerCase().includes(q),
                );
            }
            setPayments(items);
        } catch {
            setPayments([]);
        } finally {
            setLoading(false);
        }
    }, [query, status]);

    useEffect(() => {
        const timer = setTimeout(() => void load(), 250);
        return () => clearTimeout(timer);
    }, [load]);

    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Admin" title="Payment Management" description="Gateway validation records for auditing. Sensitive credentials are never exposed." />
            <div className="flex flex-wrap gap-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
                    <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                    <input className="field-input !pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Transaction ID" />
                </div>
                <select className="field-input !w-auto !py-2 !text-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="">All statuses</option>
                    {['paid', 'pending', 'failed', 'cancelled', 'refunded'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl bg-surface-soft" />
            ) : payments.length === 0 ? (
                <EmptyState title="No payments found" description="Verified gateway transactions will appear here." />
            ) : (
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Transaction ID</th>
                                <th>Order ID</th>
                                <th>Buyer</th>
                                <th>Gateway</th>
                                <th>Amount</th>
                                <th>Payment Status</th>
                                <th>Validation Date</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.map((payment) => {
                                const order = getPopulated<Order>(payment.orderId);
                                const buyer = getPopulated<AuthUser>(payment.user) ||
                                    getPopulated<AuthUser>(order?.user);
                                return (
                                    <tr key={payment._id}>
                                        <td className="font-mono text-xs">{payment.tranId || payment._id}</td>
                                        <td className="font-mono text-xs">{typeof payment.orderId === 'string' ? payment.orderId.slice(-8) : order?._id?.slice(-8) || '—'}</td>
                                        <td>{buyer?.email || '—'}</td>
                                        <td className="capitalize">{payment.gateway || 'SSLCommerz'}</td>
                                        <td className="font-bold">{formatPrice(payment.amount)}</td>
                                        <td><StatusBadge status={payment.status} /></td>
                                        <td>{formatDateTime(payment.validationDate || payment.createdAt)}</td>
                                        <td><button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(payment)}><Eye size={14} /></button></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Payment Validation Details">
                {selected && (
                    <dl className="space-y-3 text-sm">
                        {[
                            ['Transaction ID', selected.tranId || selected._id],
                            ['Amount', formatPrice(selected.amount)],
                            ['Gateway', selected.gateway || 'SSLCommerz'],
                            ['Status', selected.status],
                            ['Validation Date', formatDateTime(selected.validationDate || selected.createdAt)],
                        ].map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-4 border-b border-line pb-2">
                                <dt className="text-muted">{label}</dt>
                                <dd className="text-right font-medium">{value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
            </Modal>
        </div>
    );
}
