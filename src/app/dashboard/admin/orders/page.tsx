'use client';

import { useCallback, useEffect, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { EmptyState, PageHeader, Pagination, StatusBadge } from '@/components/ui/Common';
import { Modal } from '@/components/ui/Modal';
import { orderApi, unwrapList } from '@/lib/api';
import type { AuthUser, Order } from '@/lib/types';
import { formatDateTime, formatPrice, getPopulated } from '@/lib/utils';

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState<Order | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await orderApi.allOrders({ page, limit: 10, status });
            const result = unwrapList(data);
            let items = result.items;
            if (search.trim()) {
                const q = search.trim().toLowerCase();
                items = items.filter(
                    (o) =>
                        o._id.toLowerCase().includes(q) ||
                        (getPopulated<AuthUser>(o.user)?.email || '')
                            .toLowerCase()
                            .includes(q),
                );
            }
            setOrders(items);
            setTotalPages(result.meta.totalPages);
        } catch {
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }, [page, status, search]);

    useEffect(() => {
        const timer = setTimeout(() => void load(), 250);
        return () => clearTimeout(timer);
    }, [load]);

    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Admin" title="Order Management" description="Monitor all orders. Admins never manually mark unverified orders as paid." />
            <div className="flex flex-wrap gap-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
                    <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                    <input className="field-input !pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Order ID or buyer email" />
                </div>
                <select className="field-input !w-auto !py-2 !text-xs" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
                    <option value="">All statuses</option>
                    {['pending', 'paid', 'processing', 'completed', 'cancelled', 'failed'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl bg-surface-soft" />
            ) : orders.length === 0 ? (
                <EmptyState title="No orders found" description="Try a different search term or status." />
            ) : (
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Buyer</th>
                                <th>Products</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Order Date</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => {
                                const buyer = getPopulated<AuthUser>(order.user);
                                return (
                                    <tr key={order._id}>
                                        <td className="font-mono text-xs">#{order._id.slice(-8)}</td>
                                        <td>{buyer?.name || 'Buyer'}<br /><span className="text-xs text-muted">{buyer?.email || ''}</span></td>
                                        <td className="max-w-[220px] truncate">{order.items?.map((i) => i.name).join(', ') || '—'}</td>
                                        <td className="font-bold">{formatPrice(order.total)}</td>
                                        <td><StatusBadge status={order.status} /></td>
                                        <td>{formatDateTime(order.createdAt)}</td>
                                        <td>
                                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(order)}><Eye size={14} /></button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <Pagination page={page} totalPages={totalPages} onChange={setPage} />

            <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Order Details">
                {selected && (
                    <div className="space-y-4 text-sm">
                        <div className="grid grid-cols-2 gap-3 rounded-xl bg-surface-soft/70 p-4">
                            <div><p className="text-xs text-muted">Order ID</p><p className="font-mono text-xs font-semibold">{selected._id}</p></div>
                            <div><p className="text-xs text-muted">Total</p><p className="font-bold">{formatPrice(selected.total)}</p></div>
                            <div><p className="text-xs text-muted">Status</p><StatusBadge status={selected.status} /></div>
                            <div><p className="text-xs text-muted">Transaction</p><p className="font-mono text-xs">{selected.transactionId || '—'}</p></div>
                        </div>
                        <ul className="divide-y divide-line rounded-xl border border-line">
                            {(selected.items || []).map((item, i) => (
                                <li key={i} className="flex justify-between p-3">
                                    <span>{item.name} × {item.quantity}</span>
                                    <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </Modal>
        </div>
    );
}
