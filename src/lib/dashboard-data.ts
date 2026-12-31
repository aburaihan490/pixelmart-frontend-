import { adminApi, orderApi, reviewApi, sellerApi, unwrapList } from './api';
import type { Order, Product, Review } from './types';
import { effectivePrice } from './utils';

export interface BuyerOverview {
    totalPurchases: number;
    totalSpent: number;
    downloadableProducts: number;
    totalReviews: number;
    recentOrders: Order[];
    recentReviews: Review[];
}

export async function getBuyerOverview(): Promise<BuyerOverview> {
    try {
        const data = await adminApi.dashboard('buyer');
        return {
            totalPurchases: Number(data.totalPurchases ?? data.purchases ?? 0),
            totalSpent: Number(data.totalSpent ?? data.spent ?? 0),
            downloadableProducts: Number(
                data.downloadableProducts ?? data.downloads ?? 0,
            ),
            totalReviews: Number(data.totalReviews ?? data.reviews ?? 0),
            recentOrders: (data.recentOrders || data.orders || []) as Order[],
            recentReviews: (data.recentReviews || data.reviewsList || []) as Review[],
        };
    } catch {
        // Compose from real endpoint data below.
    }

    const [ordersResult, reviewsResult] = await Promise.allSettled([
        orderApi.myOrders({ limit: 100 }),
        reviewApi.myReviews(),
    ]);
    const orders =
        ordersResult.status === 'fulfilled'
            ? unwrapList(ordersResult.value).items
            : [];
    const reviews =
        reviewsResult.status === 'fulfilled'
            ? unwrapList(reviewsResult.value).items
            : [];
    const paidOrders = orders.filter((o) =>
        ['paid', 'completed', 'processing'].includes(String(o.status).toLowerCase()),
    );

    return {
        totalPurchases: orders.length,
        totalSpent: orders.reduce((sum, o) => sum + Number(o.total || 0), 0),
        downloadableProducts: paidOrders.reduce(
            (sum, o) => sum + (o.items?.length || 0),
            0,
        ),
        totalReviews: reviews.length,
        recentOrders: orders.slice(0, 5),
        recentReviews: reviews.slice(0, 5),
    };
}

export interface SellerOverview {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
    totalSales: number;
    grossRevenue: number;
    commission: number;
    netEarnings: number;
    averageRating: number;
    monthly: Array<{ month: string; sales: number; earnings: number }>;
    bestSellers: Product[];
    products: Product[];
}

export async function getSellerOverview(userId: string): Promise<SellerOverview> {
    // Public /products?seller=... is approved-only; /products/mine (authenticated)
    // returns all of the seller's own statuses including pending and rejected.
    const productsResult = await sellerApi.myProducts({ limit: 100 });
    const products = unwrapList(productsResult).items;
    const orderItems = await getSellerPaidOrderItems(userId);

    const grossRevenue = orderItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
    );
    const commission = grossRevenue * 0.1;
    const monthlyMap = new Map<
        string,
        { month: string; sales: number; earnings: number }
    >();
    orderItems.forEach((item) => {
        const key = new Date(item.date).toLocaleDateString('en-US', {
            month: 'short',
            year: '2-digit',
        });
        const entry = monthlyMap.get(key) || { month: key, sales: 0, earnings: 0 };
        entry.sales += item.price * item.quantity;
        entry.earnings += item.price * item.quantity * 0.9;
        monthlyMap.set(key, entry);
    });

    const rated = products.filter((p) => Number(p.rating || 0) > 0);
    const averageRating = rated.length
        ? rated.reduce((sum, p) => sum + Number(p.rating || 0), 0) / rated.length
        : 0;

    return {
        totalProducts: products.length,
        approvedProducts: products.filter((p) => p.status === 'approved').length,
        pendingProducts: products.filter((p) => p.status === 'pending').length,
        rejectedProducts: products.filter((p) => p.status === 'rejected').length,
        totalSales: orderItems.length,
        grossRevenue,
        commission,
        netEarnings: grossRevenue - commission,
        averageRating,
        monthly: Array.from(monthlyMap.values()).slice(-12),
        bestSellers: [...products]
            .sort((a, b) => (b.totalSales || 0) - (a.totalSales || 0))
            .slice(0, 5),
        products,
    };
}

export interface SellerSaleItem {
    orderId: string;
    productName: string;
    date: string;
    quantity: number;
    gross: number;
    commission: number;
    net: number;
}

export async function getSellerPaidOrderItems(userId: string): Promise<
    Array<{
        orderId: string;
        productName: string;
        date: string;
        quantity: number;
        price: number;
        sellerId: string;
    }>
> {
    try {
        const data = await orderApi.allOrders({ limit: 100 });
        const orders = unwrapList(data).items;
        const items: Array<{
            orderId: string;
            productName: string;
            date: string;
            quantity: number;
            price: number;
            sellerId: string;
        }> = [];
        orders.forEach((order) => {
            const paid =
                ['paid', 'completed', 'processing'].includes(
                    String(order.status).toLowerCase(),
                ) ||
                ['paid'].includes(String(order.paymentStatus || '').toLowerCase());
            if (!paid) return;
            (order.items || []).forEach((item) => {
                const sellerId =
                    typeof item.seller === 'string'
                        ? item.seller
                        : String(item.seller?._id || '');
                if (sellerId && sellerId === userId) {
                    items.push({
                        orderId: order._id,
                        productName: item.name,
                        date: order.createdAt,
                        quantity: item.quantity || 1,
                        price: Number(item.price || 0),
                        sellerId,
                    });
                }
            });
        });
        return items;
    } catch {
        return [];
    }
}

export async function getSellerSales(userId: string): Promise<SellerSaleItem[]> {
    const items = await getSellerPaidOrderItems(userId);
    return items.map((item) => {
        const gross = item.price * item.quantity;
        const commission = gross * 0.1;
        return {
            orderId: item.orderId,
            productName: item.productName,
            date: item.date,
            quantity: item.quantity,
            gross,
            commission,
            net: gross - commission,
        };
    });
}

export interface AdminOverview {
    totals: Record<string, number>;
    monthly: Array<{ month: string; sales: number; revenue: number }>;
    registrations: Array<{ month: string; users: number }>;
    categories: Array<{ name: string; count: number }>;
}

export async function getAdminOverview(): Promise<AdminOverview> {
    try {
        const data = await adminApi.dashboard('admin');
        return {
            totals: {
                users: Number(data.totalUsers ?? data.users ?? 0),
                sellers: Number(data.totalSellers ?? data.sellers ?? 0),
                buyers: Number(data.totalBuyers ?? data.buyers ?? 0),
                products: Number(data.totalProducts ?? data.products ?? 0),
                pendingApprovals: Number(
                    data.pendingApprovals ??
                        (Number(data.pendingProducts ?? 0) +
                            Number(data.pendingSellers ?? 0)),
                ),
                orders: Number(data.totalOrders ?? data.orders ?? 0),
                grossRevenue: Number(
                    data.verifiedGrossRevenue ?? data.grossRevenue ?? data.revenue ?? 0,
                ),
            },
            monthly: (data.monthlySales || data.monthly || []) as AdminOverview['monthly'],
            registrations: (data.registrations ||
                data.userRegistrations || []) as AdminOverview['registrations'],
            categories: (data.categoryDistribution ||
                data.categories || []) as AdminOverview['categories'],
        };
    } catch {
        // Derive from real admin endpoints.
    }

    const [usersRes, productsRes, ordersRes, applicationsRes] =
        await Promise.allSettled([
            adminApi.users(),
            adminApi.products(),
            orderApi.allOrders({ limit: 100 }),
            sellerApiApplications(),
        ]);

    const users =
        usersRes.status === 'fulfilled' ? unwrapList(usersRes.value).items : [];
    const products =
        productsRes.status === 'fulfilled' ? unwrapList(productsRes.value).items : [];
    const orders =
        ordersRes.status === 'fulfilled' ? unwrapList(ordersRes.value).items : [];
    const applications =
        applicationsRes.status === 'fulfilled'
            ? unwrapList(applicationsRes.value).items
            : [];

    const paidOrders = orders as Order[];
    const verified = paidOrders.filter((o) =>
        ['paid', 'completed', 'processing'].includes(String(o.status).toLowerCase()),
    );
    const grossRevenue = verified.reduce((sum, o) => sum + Number(o.total || 0), 0);

    const salesMap = new Map<string, { month: string; sales: number; revenue: number }>();
    verified.forEach((o) => {
        const month = new Date(o.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            year: '2-digit',
        });
        const entry = salesMap.get(month) || { month, sales: 0, revenue: 0 };
        entry.sales += 1;
        entry.revenue += Number(o.total || 0);
        salesMap.set(month, entry);
    });

    const regMap = new Map<string, { month: string; users: number }>();
    (users as unknown as Array<{ createdAt?: string; role?: string }>).forEach((u) => {
        const created = u.createdAt;
        if (!created) return;
        const month = new Date(created).toLocaleDateString('en-US', {
            month: 'short',
            year: '2-digit',
        });
        const entry = regMap.get(month) || { month, users: 0 };
        entry.users += 1;
        regMap.set(month, entry);
    });

    const catMap = new Map<string, number>();
    products.forEach((p) => {
        const cat = p.category;
        const name =
            typeof cat === 'object' && cat && 'name' in cat
                ? String(cat.name)
                : 'Uncategorized';
        catMap.set(name, (catMap.get(name) || 0) + 1);
    });

    return {
        totals: {
            users: users.length,
            sellers: (users as unknown as Array<{ role?: string }>).filter((u) => u.role === 'seller').length,
            buyers: (users as unknown as Array<{ role?: string }>).filter((u) => u.role === 'buyer').length,
            products: products.length,
            pendingApprovals:
                products.filter((p) => p.status === 'pending').length +
                applications.filter((a) => a.status === 'pending').length,
            orders: orders.length,
            grossRevenue,
        },
        monthly: Array.from(salesMap.values()).slice(-12),
        registrations: Array.from(regMap.values()).slice(-12),
        categories: Array.from(catMap.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 8),
    };
}

async function sellerApiApplications() {
    const { sellerApi } = await import('./api');
    return sellerApi.applications();
}

export function paidOrderValue(order: Order): number {
    return effectivePrice({ regularPrice: Number(order.total || 0) });
}
