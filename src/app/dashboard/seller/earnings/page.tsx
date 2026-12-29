'use client';

import { useEffect, useState } from 'react';
import { StatCard } from '@/components/ui/Common';
import { RevenueAreaChart } from '@/components/dashboard/Charts';
import { getSellerSales, type SellerSaleItem } from '@/lib/dashboard-data';
import { useAuth } from '@/components/providers/AuthProvider';
import { formatDate, formatPrice } from '@/lib/utils';

export default function SellerEarningsPage() {
    const { user } = useAuth();
    const [sales, setSales] = useState<SellerSaleItem[]>([]);

    useEffect(() => {
        if (!user) return;
        getSellerSales(user.id).then(setSales);
    }, [user]);

    const gross = sales.reduce((s, i) => s + i.gross, 0);
    const commission = sales.reduce((s, i) => s + i.commission, 0);
    const net = sales.reduce((s, i) => s + i.net, 0);

    const monthlyMap = new Map<string, { month: string; revenue: number }>();
    sales.forEach((sale) => {
        const month = new Date(sale.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        const entry = monthlyMap.get(month) || { month, revenue: 0 };
        entry.revenue += sale.net;
        monthlyMap.set(month, entry);
    });

    return (
        <div className="space-y-8">
            <div>
                <p className="section-eyebrow">Seller Finance</p>
                <h1 className="mt-1 font-display text-3xl font-bold">Earnings</h1>
                <p className="section-lead mt-2">10% platform commission · 90% net earnings on verified paid orders.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard label="Total Gross Sales" value={formatPrice(gross)} tone="primary" />
                <StatCard label="Platform Commission (10%)" value={formatPrice(commission)} tone="accent" />
                <StatCard label="Estimated Net Earnings (90%)" value={formatPrice(net)} tone="success" />
            </div>

            <div className="card-surface p-6">
                <h2 className="font-display text-lg font-bold">Monthly Net Earnings</h2>
                <div className="mt-5">
                    <RevenueAreaChart data={Array.from(monthlyMap.values())} label="Net earnings" />
                </div>
            </div>

            <div className="card-surface p-6">
                <h2 className="font-display text-lg font-bold">Earnings History</h2>
                <div className="mt-4 table-wrap !border-0">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Order</th>
                                <th>Product</th>
                                <th>Gross</th>
                                <th>Commission</th>
                                <th>Net</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sales.map((s, i) => (
                                <tr key={`${s.orderId}-${i}`}>
                                    <td>{formatDate(s.date)}</td>
                                    <td className="font-mono text-xs">#{s.orderId.slice(-8)}</td>
                                    <td>{s.productName}</td>
                                    <td>{formatPrice(s.gross)}</td>
                                    <td className="text-rose-600">−{formatPrice(s.commission)}</td>
                                    <td className="font-bold text-emerald-700">{formatPrice(s.net)}</td>
                                </tr>
                            ))}
                            {sales.length === 0 && (
                                <tr><td colSpan={6} className="py-8 text-center text-muted">No verified earnings yet.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
