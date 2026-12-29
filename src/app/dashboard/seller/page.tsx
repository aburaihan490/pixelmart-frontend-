'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CheckCircle2, Clock3, Package, Star, XCircle } from 'lucide-react';
import { PageHeader, StatCard, StatusBadge } from '@/components/ui/Common';
import { BarComparisonChart } from '@/components/dashboard/Charts';
import { useAuth } from '@/components/providers/AuthProvider';
import { getSellerOverview, type SellerOverview } from '@/lib/dashboard-data';
import { formatPrice } from '@/lib/utils';

export default function SellerOverviewPage() {
    const { user } = useAuth();
    const [data, setData] = useState<SellerOverview | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        getSellerOverview(user.id)
            .then(setData)
            .finally(() => setLoading(false));
    }, [user]);

    return (
        <div className="space-y-8">
            <PageHeader
                eyebrow="Seller Workspace"
                title="Overview"
                description="Live statistics from your own products and verified paid sales."
                action={
                    <Link href="/dashboard/seller/products/add" className="btn btn-primary">
                        Add Product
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
                        <StatCard label="Total Products" value={data?.totalProducts ?? 0} icon={<Package size={18} />} tone="primary" />
                        <StatCard label="Approved" value={data?.approvedProducts ?? 0} icon={<CheckCircle2 size={18} />} tone="success" />
                        <StatCard label="Pending" value={data?.pendingProducts ?? 0} icon={<Clock3 size={18} />} tone="accent" />
                        <StatCard label="Rejected" value={data?.rejectedProducts ?? 0} icon={<XCircle size={18} />} />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard label="Total Sales" value={data?.totalSales ?? 0} hint="Verified paid items" />
                        <StatCard label="Gross Sales" value={formatPrice(data?.grossRevenue ?? 0)} />
                        <StatCard label="Estimated Earnings" value={formatPrice(data?.netEarnings ?? 0)} hint="90% after 10% commission" tone="success" />
                        <StatCard label="Average Rating" value={(data?.averageRating ?? 0).toFixed(1)} icon={<Star size={18} />} tone="accent" />
                    </div>

                    <div className="card-surface p-6">
                        <h2 className="font-display text-lg font-bold">Monthly Sales &amp; Earnings</h2>
                        <p className="mt-1 text-xs text-muted">Computed from verified paid orders containing your products.</p>
                        <div className="mt-5">
                            <BarComparisonChart
                                data={data?.monthly || []}
                                bars={[
                                    { key: 'sales', label: 'Earnings (৳)', color: '#4f46e5' },
                                    { key: 'earnings', label: 'Net (৳)', color: '#0e9f6e' },
                                ]}
                            />
                        </div>
                    </div>

                    <div className="card-surface p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="font-display text-lg font-bold">Best-Selling Products</h2>
                            <Link href="/dashboard/seller/products" className="text-xs font-semibold text-primary hover:underline">All products</Link>
                        </div>
                        {!data?.bestSellers.length ? (
                            <p className="text-sm text-muted">No products yet.</p>
                        ) : (
                            <div className="table-wrap !border-0">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Product</th>
                                            <th>Price</th>
                                            <th>Sales</th>
                                            <th>Rating</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.bestSellers.map((product) => (
                                            <tr key={product._id}>
                                                <td className="font-semibold">{product.name}</td>
                                                <td>{formatPrice(product.discountPrice ?? product.regularPrice)}</td>
                                                <td>{product.totalSales || 0}</td>
                                                <td>{(product.rating || 0).toFixed(1)} ★</td>
                                                <td><StatusBadge status={product.status} /></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
