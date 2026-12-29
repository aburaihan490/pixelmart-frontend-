'use client';

import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { EmptyState, PageHeader, Pagination, StatusBadge } from '@/components/ui/Common';
import { Modal } from '@/components/ui/Modal';
import { orderApi, unwrapList } from '@/lib/api';
import type { Order } from '@/lib/types';
import { formatDate, formatDateTime, formatPrice } from '@/lib/utils';

export default function BuyerPurchasesPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState<Order | null>(null);

    useEffect(() => {
        let active = true;
        setLoading(true);
        orderApi
            .myOrders({ page: meta.page, limit: 10 })
            .then((data) => {
                if (!active) return;
                const result = unwrapList(data);
                setOrders(result.items);
                setMeta({
                    page: result.meta.page,
                    totalPages: result.meta.totalPages,
                    total: result.meta.total,
                });
            })
            .catch(() => active && setOrders([]))
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [meta.page]);

    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Buyer" title="My Purchases" description="Only your own orders are shown here." />

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl bg-surface-soft" />
            ) : orders.length === 0 ? (
                <EmptyState title="No orders yet" description="Purchased digital assets will be listed here." actionHref="/explore-products" actionLabel="Explore Products" />
            ) : (
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Purchase Date</th>
                                <th>Products</th>
                                <th>Total Amount</th>
                                <th>Payment</th>
                                <th>Order Status</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr key={order._id}>
                                    <td className="font-mono text-xs">#{order._id.slice(-8)}</td>
                                    <td>{formatDate(order.createdAt)}</td>
                                    <td className="max-w-[240px] truncate">
                                        {order.items?.map((i) => i.name).join(', ') || '—'}
                                    </td>
                                    <td className="font-bold">{formatPrice(order.total)}</td>
                                    <td><StatusBadge status={order.paymentStatus || order.status} /></td>
                                    <td><StatusBadge status={order.status} /></td>
                                    <td>
                                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(order)}>
                                            <Eye size={14} /> View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={(page) => setMeta((m) => ({ ...m, page }))} />

            <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Order Details">
                {selected && (
                    <div className="space-y-4 text-sm">
                        <div className="grid grid-cols-2 gap-3 rounded-xl bg-surface-soft/70 p-4">
                            <div>
                                <p className="text-xs text-muted">Order ID</p>
                                <p className="font-mono font-semibold">{selected._id}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted">Placed</p>
                                <p className="font-semibold">{formatDateTime(selected.createdAt)}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted">Total</p>
                                <p className="font-bold">{formatPrice(selected.total)}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted">Transaction</p>
                                <p className="font-mono font-semibold">{selected.transactionId || '—'}</p>
                            </div>
                        </div>
                        <div>
                            <p className="field-label">Items</p>
                            <ul className="divide-y divide-line rounded-xl border border-line">
                                {(selected.items || []).map((item, i) => (
                                    <li key={i} className="flex justify-between p-3">
                                        <span>{item.name} × {item.quantity}</span>
                                        <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
