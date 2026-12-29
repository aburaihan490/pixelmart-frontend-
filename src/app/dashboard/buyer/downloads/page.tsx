'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, PageHeader, StatusBadge } from '@/components/ui/Common';
import { orderApi, unwrapList } from '@/lib/api';
import type { Order } from '@/lib/types';
import { formatDate, formatPrice } from '@/lib/utils';

export default function BuyerDownloadsPage() {
    const [items, setItems] = useState<Array<{ order: Order; name: string; price: number; itemId: string }>>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        orderApi
            .myOrders({ limit: 100 })
            .then((data) => {
                const paid = unwrapList(data).items.filter((o) =>
                    ['paid', 'completed', 'processing'].includes(String(o.status).toLowerCase()),
                );
                setItems(
                    paid.flatMap((order) =>
                        (order.items || []).map((item, i) => ({
                            order,
                            name: item.name,
                            price: item.price,
                            itemId: String(item._id || item.product || i),
                        })),
                    ),
                );
            })
            .catch(() => setItems([]))
            .finally(() => setLoading(false));
    }, []);

    const download = async (itemId: string) => {
        try {
            const { getBackendToken } = await import('@/lib/api');
            const { API_BASE_URL } = await import('@/lib/constants');
            const token = await getBackendToken();
            const res = await fetch(`${API_BASE_URL}/downloads/${itemId}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            if (!res.ok) throw new Error('Download is not available for this item');
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = '';
            anchor.click();
            URL.revokeObjectURL(url);
            toast.success('Download started');
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Download failed');
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Buyer" title="Downloads" description="Private files unlocked by your verified paid orders." />
            {loading ? (
                <div className="h-48 animate-pulse rounded-2xl bg-surface-soft" />
            ) : items.length === 0 ? (
                <EmptyState title="No downloads available" description="Complete a verified payment to unlock your digital files." actionHref="/explore-products" actionLabel="Explore Products" />
            ) : (
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Order</th>
                                <th>Purchased</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={`${item.order._id}-${item.itemId}`}>
                                    <td className="font-semibold">{item.name}</td>
                                    <td className="font-mono text-xs">#{item.order._id.slice(-8)}</td>
                                    <td>{formatDate(item.order.createdAt)}</td>
                                    <td>{formatPrice(item.price)}</td>
                                    <td><StatusBadge status={item.order.status} /></td>
                                    <td>
                                        <button type="button" className="btn btn-primary btn-sm" onClick={() => void download(item.itemId)}>
                                            <Download size={14} /> Download
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
