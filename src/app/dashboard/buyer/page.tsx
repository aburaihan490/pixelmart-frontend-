'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Download, PackageCheck, ShoppingBag, Star } from 'lucide-react';
import { EmptyState, PageHeader, StatCard, StatusBadge } from '@/components/ui/Common';
import { useAuth } from '@/components/providers/AuthProvider';
import { getBuyerOverview, type BuyerOverview } from '@/lib/dashboard-data';
import { formatDate, formatPrice } from '@/lib/utils';

export default function BuyerOverviewPage() {
    const { refresh } = useAuth();
    const [data, setData] = useState<BuyerOverview | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        void refresh();
        getBuyerOverview()
            .then(setData)
            .finally(() => setLoading(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="space-y-8">
            <PageHeader
                eyebrow="Buyer Workspace"
                title="Overview"
                description="Your purchases, downloads, and reviews — calculated from your own data."
                action={
                    <Link href="/explore-products" className="btn btn-primary">
                        Explore Products
                    </Link>
                }
            />

            {loading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-28 animate-pulse rounded-2xl bg-surface-soft" />
                    ))}
                </div>
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard label="Total Purchases" value={data?.totalPurchases ?? 0} icon={<ShoppingBag size={18} />} tone="primary" />
                        <StatCard label="Total Amount Spent" value={formatPrice(data?.totalSpent ?? 0)} icon={<PackageCheck size={18} />} tone="accent" />
                        <StatCard label="Downloadable Products" value={data?.downloadableProducts ?? 0} icon={<Download size={18} />} tone="success" />
                        <StatCard label="My Reviews" value={data?.totalReviews ?? 0} icon={<Star size={18} />} />
                    </div>

                    <div className="card-surface p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="font-display text-lg font-bold">Recent Purchases</h2>
                            <Link href="/dashboard/buyer/purchases" className="text-xs font-semibold text-primary hover:underline">
                                View all
                            </Link>
                        </div>
                        {!data?.recentOrders.length ? (
                            <EmptyState
                                title="No purchases yet"
                                description="Your completed orders will appear here."
                                actionHref="/explore-products"
                                actionLabel="Explore Products"
                            />
                        ) : (
                            <div className="table-wrap !border-0">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Order ID</th>
                                            <th>Date</th>
                                            <th>Items</th>
                                            <th>Total</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.recentOrders.map((order) => (
                                            <tr key={order._id}>
                                                <td className="font-mono text-xs">#{order._id.slice(-8)}</td>
                                                <td>{formatDate(order.createdAt)}</td>
                                                <td>{order.items?.length || 0} product(s)</td>
                                                <td className="font-bold">{formatPrice(order.total)}</td>
                                                <td><StatusBadge status={order.status} /></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <div className="card-surface p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="font-display text-lg font-bold">Recently Accessed Downloads</h2>
                            <Link href="/dashboard/buyer/downloads" className="text-xs font-semibold text-primary hover:underline">
                                All downloads
                            </Link>
                        </div>
                        {!data?.recentOrders.some((o) => ['paid', 'completed'].includes(String(o.status).toLowerCase())) ? (
                            <p className="text-sm text-muted">No unlocked downloads yet. Paid orders unlock private files automatically.</p>
                        ) : (
                            <ul className="divide-y divide-line">
                                {data.recentOrders
                                    .filter((o) => ['paid', 'completed'].includes(String(o.status).toLowerCase()))
                                    .flatMap((o) => o.items || [])
                                    .slice(0, 5)
                                    .map((item, index) => (
                                        <li key={`${item._id || index}`} className="flex items-center justify-between py-3 text-sm">
                                            <span className="font-medium">{item.name}</span>
                                            <Link href="/dashboard/buyer/downloads" className="btn btn-outline btn-sm">
                                                <Download size={14} /> Download
                                            </Link>
                                        </li>
                                    ))}
                            </ul>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
