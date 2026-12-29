'use client';

import { useEffect, useState } from 'react';
import { Pencil, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, PageHeader, StarRating } from '@/components/ui/Common';
import { Modal } from '@/components/ui/Modal';
import { reviewApi, unwrapList } from '@/lib/api';
import type { Product, Review } from '@/lib/types';
import { formatDate, getPopulated } from '@/lib/utils';

export default function BuyerReviewsPage() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState<Review | null>(null);
    const [editRating, setEditRating] = useState(5);
    const [editComment, setEditComment] = useState('');

    const load = async () => {
        setLoading(true);
        try {
            const data = await reviewApi.myReviews();
            setReviews(unwrapList(data).items);
        } catch {
            setReviews([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void Promise.resolve().then(load);
    }, []);

    const save = async () => {
        if (!editing) return;
        try {
            await reviewApi.update(editing._id, {
                rating: editRating,
                comment: editComment.trim(),
            });
            toast.success('Review updated');
            setEditing(null);
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Update failed');
        }
    };

    const remove = async (id: string) => {
        try {
            await reviewApi.remove(id);
            toast.success('Review deleted');
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Delete failed');
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Buyer" title="My Reviews" description="Manage reviews you wrote for verified purchases." />

            {loading ? (
                <div className="h-48 animate-pulse rounded-2xl bg-surface-soft" />
            ) : reviews.length === 0 ? (
                <EmptyState title="No reviews submitted" description="After a verified purchase, you can leave a review on the product page." actionHref="/explore-products" actionLabel="Explore Products" icon={<Star size={24} />} />
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {reviews.map((review) => {
                        const product = getPopulated<Product>(review.product);
                        return (
                            <article key={review._id} className="card-surface p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="font-display text-sm font-bold">
                                            {product?.name || 'Digital product'}
                                        </p>
                                        <p className="text-xs text-muted">{formatDate(review.createdAt)}</p>
                                    </div>
                                    <div className="flex gap-1">
                                        <button type="button" className="btn btn-ghost btn-sm !p-2" onClick={() => { setEditing(review); setEditRating(review.rating); setEditComment(review.comment); }} aria-label="Edit">
                                            <Pencil size={14} />
                                        </button>
                                        <button type="button" className="btn btn-ghost btn-sm !p-2 text-rose-600" onClick={() => void remove(review._id)} aria-label="Delete">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                                <div className="mt-3"><StarRating value={review.rating} size={14} /></div>
                                <p className="mt-3 text-sm leading-relaxed text-ink">{review.comment}</p>
                            </article>
                        );
                    })}
                </div>
            )}

            <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit Review">
                <div className="space-y-4">
                    <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((value) => (
                            <button key={value} type="button" onClick={() => setEditRating(value)} aria-label={`Rate ${value}`}>
                                <Star size={22} className={value <= editRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
                            </button>
                        ))}
                    </div>
                    <textarea rows={4} className="field-input resize-y" value={editComment} onChange={(e) => setEditComment(e.target.value)} />
                    <div className="flex gap-2">
                        <button type="button" className="btn btn-primary" onClick={() => void save()}>Save Changes</button>
                        <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
