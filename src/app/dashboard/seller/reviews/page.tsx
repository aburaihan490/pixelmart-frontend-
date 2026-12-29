'use client';

import { useEffect, useState } from 'react';
import { EmptyState, PageHeader, StarRating } from '@/components/ui/Common';
import { reviewApi, unwrapList } from '@/lib/api';
import type { Product, Review } from '@/lib/types';
import { formatDate, getPopulated } from '@/lib/utils';

export default function SellerReviewsPage() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [productFilter, setProductFilter] = useState('');
    const [ratingFilter, setRatingFilter] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.allSettled([reviewApi.all(), reviewApi.myReviews()])
            .then(([allRes, myRes]) => {
                const all = allRes.status === 'fulfilled' ? unwrapList(allRes.value).items : [];
                const mine = myRes.status === 'fulfilled' ? unwrapList(myRes.value).items : [];
                setReviews(all.length ? all : mine);
            })
            .finally(() => setLoading(false));
        import('@/lib/api')
            .then(({ sellerApi, unwrapList: unwrap }) => sellerApi.myProducts().then((d) => setProducts(unwrap(d).items)))
            .catch(() => {});
    }, []);

    const productId = (review: Review) => {
        const p = getPopulated<Product>(review.product);
        return p?._id || String(review.product || '');
    };
    const myProductIds = new Set(products.map((p) => p._id));
    const scoped = reviews.filter((r) => myProductIds.size === 0 || myProductIds.has(productId(r)));
    const filtered = scoped.filter((r) => {
        if (productFilter && productId(r) !== productFilter) return false;
        if (ratingFilter && Number(r.rating) !== Number(ratingFilter)) return false;
        return true;
    });

    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Seller" title="Reviews" description="Customer feedback on your products. Sellers cannot edit or delete reviews." />
            <div className="flex flex-wrap gap-3">
                <select className="field-input !w-auto !py-2 !text-xs" value={productFilter} onChange={(e) => setProductFilter(e.target.value)}>
                    <option value="">All my products</option>
                    {products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
                <select className="field-input !w-auto !py-2 !text-xs" value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)}>
                    <option value="">All ratings</option>
                    {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} stars</option>)}
                </select>
            </div>

            {loading ? (
                <div className="h-48 animate-pulse rounded-2xl bg-surface-soft" />
            ) : filtered.length === 0 ? (
                <EmptyState title="No reviews found" description="Reviews for your published products will show here." />
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {filtered.map((review) => {
                        const product = getPopulated<Product>(review.product);
                        const reviewer = getPopulated<{ name?: string }>(review.user)?.name ||
                            review.reviewerName || 'Verified Buyer';
                        return (
                            <article key={review._id} className="card-surface p-5">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-sm font-bold">{reviewer}</p>
                                    <StarRating value={review.rating} size={14} />
                                </div>
                                <p className="mt-2 text-xs font-semibold text-primary">{product?.name || 'Product'}</p>
                                <p className="mt-3 text-sm leading-relaxed text-ink">{review.comment}</p>
                                <p className="mt-3 text-[11px] text-muted">{formatDate(review.createdAt)}</p>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
