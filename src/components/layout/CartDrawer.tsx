'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart, cartItemProductId } from '@/components/providers/CartProvider';
import { formatPrice, effectivePrice, getPopulated } from '@/lib/utils';
import type { Product } from '@/lib/types';

export function CartDrawer() {
    const { drawerOpen, setDrawerOpen, items, subtotal, update, remove, loading } =
        useCart();

    return (
        <AnimatePresence>
            {drawerOpen && (
                <motion.div
                    className="fixed inset-0 z-50 flex justify-end"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <div
                        className="absolute inset-0 bg-ink-strong/45 backdrop-blur-[2px]"
                        onClick={() => setDrawerOpen(false)}
                        aria-hidden="true"
                    />
                    <motion.aside
                        className="relative z-10 flex h-full w-full max-w-md flex-col bg-background shadow-2xl"
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                        aria-label="Shopping cart"
                    >
                        <div className="flex items-center justify-between border-b border-line px-6 py-5">
                            <div className="flex items-center gap-2.5">
                                <ShoppingBag size={19} className="text-primary" />
                                <h2 className="font-display text-lg font-bold">
                                    Your Cart
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDrawerOpen(false)}
                                className="btn btn-ghost btn-sm !p-2"
                                aria-label="Close cart"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 py-5">
                            {loading ? (
                                <div className="space-y-4">
                                    {[1, 2].map((i) => (
                                        <div key={i} className="h-24 animate-pulse rounded-xl bg-surface-soft" />
                                    ))}
                                </div>
                            ) : items.length === 0 ? (
                                <div className="flex h-full flex-col items-center justify-center text-center">
                                    <ShoppingBag size={36} className="text-muted/50" />
                                    <p className="mt-4 font-display font-bold">
                                        Your cart is empty
                                    </p>
                                    <p className="mt-1 text-sm text-muted">
                                        Explore digital assets to get started.
                                    </p>
                                    <Link
                                        href="/explore-products"
                                        onClick={() => setDrawerOpen(false)}
                                        className="btn btn-primary mt-5"
                                    >
                                        Explore Products
                                    </Link>
                                </div>
                            ) : (
                                <ul className="space-y-4">
                                    {items.map((item) => {
                                        const product = getPopulated<Product>(item.product);
                                        const id = cartItemProductId(item);
                                        return (
                                            <li
                                                key={id}
                                                className="flex gap-3 rounded-xl border border-line bg-surface p-3"
                                            >
                                                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-soft">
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
                                                    <p className="truncate text-sm font-semibold text-ink-strong">
                                                        {product?.name || 'Digital product'}
                                                    </p>
                                                    <p className="mt-0.5 text-xs font-semibold text-primary">
                                                        {formatPrice(
                                                            product ? effectivePrice(product) : 0,
                                                        )}
                                                    </p>
                                                    <div className="mt-2 flex items-center justify-between">
                                                        <div className="inline-flex items-center rounded-lg border border-line">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    void update(id, item.quantity - 1)
                                                                }
                                                                className="p-1.5 text-muted hover:text-ink"
                                                                aria-label="Decrease quantity"
                                                            >
                                                                <Minus size={13} />
                                                            </button>
                                                            <span className="px-2 text-xs font-semibold">
                                                                {item.quantity}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    void update(id, item.quantity + 1)
                                                                }
                                                                className="p-1.5 text-muted hover:text-ink"
                                                                aria-label="Increase quantity"
                                                            >
                                                                <Plus size={13} />
                                                            </button>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => void remove(id)}
                                                            className="text-rose-500 hover:text-rose-700"
                                                            aria-label="Remove item"
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>

                        {items.length > 0 && (
                            <div className="border-t border-line bg-surface px-6 py-5">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted">Subtotal</span>
                                    <span className="font-display text-lg font-bold">
                                        {formatPrice(subtotal)}
                                    </span>
                                </div>
                                <p className="mt-1 text-xs text-muted">
                                    Discounts &amp; final amount are calculated at checkout.
                                </p>
                                <Link
                                    href="/checkout"
                                    onClick={() => setDrawerOpen(false)}
                                    className="btn btn-primary btn-block mt-4"
                                >
                                    Proceed to Checkout
                                </Link>
                            </div>
                        )}
                    </motion.aside>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
