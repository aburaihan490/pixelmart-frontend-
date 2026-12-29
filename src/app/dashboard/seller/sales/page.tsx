'use client';

import { useEffect, useState } from 'react';
import { EmptyState, PageHeader } from '@/components/ui/Common';
import { getSellerSales, type SellerSaleItem } from '@/lib/dashboard-data';
import { useAuth } from '@/components/providers/AuthProvider';
import { formatDate, formatPrice } from '@/lib/utils';

export default function SellerSalesPage() {
    const { user } = useAuth();
    const [sales, setSales] = useState<SellerSaleItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        getSellerSales(user.id)
            .then(setSales)
            .finally(() => setLoading(false));
    }, [user]);

    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Seller" title="Sales" description="Order items from successfully paid orders containing your products only." />
            {loading ? (
                <div className="h-48 animate-pulse rounded-2xl bg-surface-soft" />
            ) : sales.length === 0 ? (
                <EmptyState title="No sales yet" description="Paid orders for your approved products will appear here." />
            ) : (
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Product</th>
                                <th>Purchase Date</th>
                                <th>Qty</th>
                                <th>Gross Sale</th>
                                <th>Commission (10%)</th>
                                <th>Net Earnings (90%)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sales.map((sale, i) => (
                                <tr key={`${sale.orderId}-${i}`}>
                                    <td className="font-mono text-xs">#{sale.orderId.slice(-8)}</td>
                                    <td className="font-semibold">{sale.productName}</td>
                                    <td>{formatDate(sale.date)}</td>
                                    <td>{sale.quantity}</td>
                                    <td>{formatPrice(sale.gross)}</td>
                                    <td className="text-rose-600">−{formatPrice(sale.commission)}</td>
                                    <td className="font-bold text-emerald-700">{formatPrice(sale.net)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
