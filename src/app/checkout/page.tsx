'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { CreditCard, LockKeyhole, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { PublicShell } from '@/components/layout/PublicShell';
import { EmptyState, PageHeader } from '@/components/ui/Common';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCart, cartItemProductId } from '@/components/providers/CartProvider';
import { cartApi, orderApi, paymentApi } from '@/lib/api';
import type { Product } from '@/lib/types';
import { effectivePrice, formatPrice, getPopulated } from '@/lib/utils';

function CheckoutContent() {
    const router = useRouter();
    const { user } = useAuth();
    const { items, subtotal, loading: cartLoading, refresh, clearLocal } = useCart();
    const [submitting, setSubmitting] = useState(false);

    const refreshCart = useCallback(async () => {
        try {
            const cart = await cartApi.get();
            // Sync provider state via its own refresh
            void refresh();
            return cart.items || [];
        } catch {
            return [];
        }
    }, [refresh]);

    useEffect(() => {
        void refreshCart();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const discount = items.reduce((sum, item) => {
        const product = getPopulated<Product>(item.product);
        if (!product) return sum;
        const saving = Math.max(0, product.regularPrice - effectivePrice(product));
        return sum + saving * (item.quantity || 1);
    }, 0);
    const regularTotal = subtotal + discount;

    const checkout = async () => {
        if (items.length === 0) {
            toast.error('Your cart is empty');
            return;
        }
        setSubmitting(true);
        try {
            const order = await orderApi.create();
            clearLocal();
            const payment = await paymentApi.initiate(order._id);
            const gatewayUrl = payment.gatewayUrl || payment.redirectUrl;
            if (gatewayUrl) {
                window.location.href = gatewayUrl;
                return;
            }
            toast.info(
                'Order created, but the payment gateway did not return a redirect URL.',
            );
            router.push(`/payment/cancelled?order=${order._id}`);
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : 'Checkout failed',
            );
            void refresh();
        } finally {
            setSubmitting(false);
        }
    };

    if (cartLoading) {
        return (
            <div className="container-page py-14">
                <div className="h-72 animate-pulse rounded-2xl bg-surface-soft" />
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="container-page py-14">
                <EmptyState
                    title="Your cart is empty"
                    description="Add a digital product to your cart before proceeding to checkout."
                    actionHref="/explore-products"
                    actionLabel="Explore Products"
                />
            </div>
        );
    }

    return (
        <div className="container-page py-12">
            <PageHeader
                eyebrow="Secure Checkout"
                title="Review your order"
                description="All totals are calculated on the server — discounts are applied automatically."
            />

            <div className="mt-10 grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
                <div className="card-surface p-6">
                    <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                        <ShoppingBag size={18} className="text-primary" />
                        Items ({items.length})
                    </h2>
                    <ul className="mt-5 divide-y divide-line">
                        {items.map((item) => {
                            const product = getPopulated<Product>(item.product);
                            const id = cartItemProductId(item);
                            return (
                                <li key={id} className="flex gap-4 py-4">
                                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-soft">
                                        {product?.thumbnail && (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={product.thumbnail}
                                                alt={product.name}
                                                className="h-full w-full object-cover"
                                            />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-bold text-ink-strong">
                                            {product?.name || 'Digital product'}
                                        </p>
                                        <p className="mt-0.5 text-xs text-muted">
                                            {product?.fileType?.toUpperCase()} · Qty{' '}
                                            {item.quantity}
                                        </p>
                                    </div>
                                    <p className="text-sm font-bold text-ink-strong">
                                        {formatPrice(
                                            (product ? effectivePrice(product) : 0) *
                                                item.quantity,
                                        )}
                                    </p>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <aside className="card-surface h-fit p-6">
                    <h2 className="font-display text-lg font-bold">Order Summary</h2>
                    <div className="mt-5 space-y-3 text-sm">
                        <div className="flex justify-between text-muted">
                            <span>Subtotal</span>
                            <span>{formatPrice(regularTotal)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-700">
                            <span>Applicable Discount</span>
                            <span>{discount > 0 ? `−${formatPrice(discount)}` : '৳0'}</span>
                        </div>
                        <div className="flex justify-between border-t border-line pt-3 font-bold text-ink-strong">
                            <span>Final Amount</span>
                            <span className="font-display text-xl">
                                {formatPrice(subtotal)}
                            </span>
                        </div>
                    </div>

                    <div className="mt-5 rounded-xl bg-surface-soft p-3 text-xs text-muted">
                        <p className="flex items-center gap-1.5 font-semibold text-ink">
                            <CreditCard size={14} className="text-primary" />
                            Verified payment gateway
                        </p>
                        <p className="mt-1">
                            Ordering as {user?.name} ({user?.email}). Payment is
                            initiated and verified by the Express backend.
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void checkout()}
                        className="btn btn-primary btn-block mt-6 !h-11"
                    >
                        <LockKeyhole size={16} />
                        {submitting ? 'Creating order…' : 'Place Order & Pay'}
                    </button>
                    <Link
                        href="/explore-products"
                        className="btn btn-ghost btn-block btn-sm mt-2"
                    >
                        Continue Shopping
                    </Link>
                </aside>
            </div>
        </div>
    );
}

export default function CheckoutPage() {
    return (
        <PublicShell>
            <AuthGuard roles={['buyer']}>
                <CheckoutContent />
            </AuthGuard>
        </PublicShell>
    );
}
