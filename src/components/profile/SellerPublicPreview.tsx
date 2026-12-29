'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { catalogApi, unwrapList } from '@/lib/api';
import { useAuth } from '@/components/providers/AuthProvider';
import { ProductGrid } from '@/components/product/ProductGrid';
import type { Product } from '@/lib/types';

export function SellerPublicPreview() {
    const { user } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);

    useEffect(() => {
        if (!user) return;
        catalogApi
            .getProducts({ seller: user.id, limit: 6 })
            .then((data) => setProducts(unwrapList(data).items.filter((p) => p.status === 'approved')))
            .catch(() => setProducts([]));
    }, [user]);

    return (
        <section className="card-surface p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="font-display text-lg font-bold">Your Public Listings</h2>
                    <p className="text-xs text-muted">Approved products visible to buyers.</p>
                </div>
                {user && (
                    <Link href={`/creators/${user.id}`} className="btn btn-outline btn-sm">
                        View Public Profile
                    </Link>
                )}
            </div>
            <ProductGrid products={products} emptyTitle="No approved listings yet" emptyDescription="Once an admin approves your products, they will appear here." />
        </section>
    );
}
