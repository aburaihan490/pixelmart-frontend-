'use client';

import { useEffect, useState } from 'react';
import { Boxes, Clock3, DollarSign, ShoppingBag, Users, UserCheck, UserRound } from 'lucide-react';
import { PageHeader, StatCard } from '@/components/ui/Common';
import { BarComparisonChart, CategoryPieChart, RevenueAreaChart } from '@/components/dashboard/Charts';
import { getAdminOverview, type AdminOverview } from '@/lib/dashboard-data';
import { formatPrice } from '@/lib/utils';

export default function AdminOverviewPage() {
    const [data, setData] = useState<AdminOverview | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getAdminOverview()
            .then(setData)
            .finally(() => setLoading(false));
    }, []);

    const totals = data?.totals || {};

    return (
        <div className="space-y-8">
            <PageHeader
                eyebrow="Admin Control Center"
                title="Platform Overview"
                description="Aggregated from real database records — users, listings, orders, and verified revenue."
            />

            {loading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                        <div key={i} className="h-28 animate-pulse rounded-2xl bg-surface-soft" />
                    ))}
                </div>
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard label="Total Users" value={totals.users ?? 0} icon={<Users size={18} />} tone="primary" />
                        <StatCard label="Sellers" value={totals.sellers ?? 0} icon={<UserCheck size={18} />} tone="success" />
                        <StatCard label="Buyers" value={totals.buyers ?? 0} icon={<UserRound size={18} />} />
                        <StatCard label="Total Products" value={totals.products ?? 0} icon={<Boxes size={18} />} tone="accent" />
                        <StatCard label="Pending Approvals" value={totals.pendingApprovals ?? 0} icon={<Clock3 size={18} />} tone="accent" />
                        <StatCard label="Total Orders" value={totals.orders ?? 0} icon={<ShoppingBag size={18} />} />
                        <StatCard label="Verified Gross Revenue" value={formatPrice(totals.grossRevenue ?? 0)} icon={<DollarSign size={18} />} tone="success" />
                    </div>

                    <div className="card-surface p-6">
                        <h2 className="font-display text-lg font-bold">Monthly Sales &amp; Revenue</h2>
                        <div className="mt-5">
                            <RevenueAreaChart
                                data={data?.monthly || []}
                                xKey="month"
                                yKey="revenue"
                                label="Gross revenue"
                            />
                        </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <div className="card-surface p-6">
                            <h2 className="font-display text-lg font-bold">User Registrations</h2>
                            <div className="mt-5">
                                <BarComparisonChart
                                    data={data?.registrations || []}
                                    bars={[{ key: 'users', label: 'New users', color: '#4f46e5' }]}
                                />
                            </div>
                        </div>
                        <div className="card-surface p-6">
                            <h2 className="font-display text-lg font-bold">Category Distribution</h2>
                            <div className="mt-5">
                                <CategoryPieChart data={data?.categories || []} />
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
