'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { MessageSquareQuote, Pencil, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { reviewApi, unwrapList } from '@/lib/api';
import { useAuth } from '@/components/providers/AuthProvider';
import { EmptyState, StarRating } from '@/components/ui/Common';
import type { Review } from '@/lib/types';
import { formatDate, getPopulated } from '@/lib/utils';

export function ReviewsSection({ productId }: { productId: string }) {
    const { user } = useAuth();
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editComment, setEditComment] = useState('');
    const [editRating, setEditRating] = useState(5);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await reviewApi.productReviews(productId);
            setReviews(unwrapList(data).items);
        } catch {
            setReviews([]);
        } finally {
            setLoading(false);
        }
    }, [productId]);

    useEffect(() => {
        void Promise.resolve().then(load);
    }, [load]);

    const canReview = user?.role === 'buyer';

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (comment.trim().length < 3) {
            toast.error('Please write at least 3 characters');
            return;
        }
        setSubmitting(true);
        try {
            await reviewApi.create({
                product: productId,
                rating,
                comment: comment.trim(),
            });
            toast.success('Review submitted');
            setComment('');
            setRating(5);
            await load();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Only verified purchasers can review this product',
            );
        } finally {
            setSubmitting(false);
        }
    };

    const saveEdit = async (id: string) => {
        try {
            await reviewApi.update(id, {
                rating: editRating,
                comment: editComment.trim(),
            });
            toast.success('Review updated');
            setEditingId(null);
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

    const reviewerId = (review: Review): string => {
        const u = getPopulated<{ _id?: string; id?: string }>(review.user) ||
            getPopulated<{ _id?: string; id?: string }>(review.buyer);
        return String(u?._id || u?.id || review.user || review.buyer || '');
    };

    return (
        <section className="mt-14 border-t border-line pt-12">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <p className="section-eyebrow">Verified Purchasers</p>
                    <h2 className="mt-1 font-display text-2xl font-bold">
                        Customer Reviews ({reviews.length})
                    </h2>
                </div>
            </div>

            {canReview && (
                <form
                    onSubmit={submit}
                    className="card-surface mt-6 space-y-4 p-6"
                >
                    <h3 className="font-display text-base font-bold">
                        Share your experience
                    </h3>
                    <p className="text-xs text-muted">
                        Only buyers with a verified paid order for this product can
                        submit one review.
                    </p>
                    <div>
                        <span className="field-label">Your rating</span>
                        <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setRating(value)}
                                    aria-label={`Rate ${value} stars`}
                                    className="p-0.5"
                                >
                                    <Star
                                        size={22}
                                        className={
                                            value <= rating
                                                ? 'fill-amber-400 text-amber-400'
                                                : 'text-slate-300'
                                        }
                                    />
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="field-label" htmlFor="review-comment">
                            Comment
                        </label>
                        <textarea
                            id="review-comment"
                            rows={3}
                            required
                            className="field-input resize-y"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="What did you like about this asset?"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="btn btn-primary"
                    >
                        {submitting ? 'Submitting…' : 'Submit Review'}
                    </button>
                </form>
            )}

            {loading ? (
                <div className="mt-6 space-y-4">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-28 animate-pulse rounded-xl bg-surface-soft" />
                    ))}
                </div>
            ) : reviews.length === 0 ? (
                <div className="mt-6">
                    <EmptyState
                        title="No reviews yet"
                        description="Verified buyers will be able to share feedback here after purchase."
                        icon={<MessageSquareQuote size={24} />}
                    />
                </div>
            ) : (
                <div className="mt-6 space-y-4">
                    {reviews.map((review) => {
                        const owner = reviewerId(review);
                        const isOwn = Boolean(user && owner && owner === user.id);
                        const name =
                            getPopulated<{ name?: string }>(review.user)?.name ||
                            getPopulated<{ name?: string }>(review.buyer)?.name ||
                            review.reviewerName ||
                            'Verified Buyer';
                        return (
                            <article key={review._id} className="card-surface p-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-bold text-ink-strong">
                                            {name}
                                        </p>
                                        <p className="text-xs text-muted">
                                            {formatDate(review.createdAt)} · Verified purchase
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <StarRating value={review.rating} size={14} />
                                        {isOwn && (
                                            <div className="ml-2 flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingId(review._id);
                                                        setEditComment(review.comment);
                                                        setEditRating(review.rating);
                                                    }}
                                                    className="btn btn-ghost btn-sm !p-2"
                                                    aria-label="Edit review"
                                                >
                                                    <Pencil size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => void remove(review._id)}
                                                    className="btn btn-ghost btn-sm !p-2 text-rose-600"
                                                    aria-label="Delete review"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {editingId === review._id ? (
                                    <div className="mt-4 space-y-3">
                                        <div className="flex items-center gap-1">
                                            {[1, 2, 3, 4, 5].map((value) => (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    onClick={() => setEditRating(value)}
                                                    aria-label={`Edit rating ${value}`}
                                                >
                                                    <Star
                                                        size={18}
                                                        className={
                                                            value <= editRating
                                                                ? 'fill-amber-400 text-amber-400'
                                                                : 'text-slate-300'
                                                        }
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                        <textarea
                                            rows={3}
                                            className="field-input resize-y"
                                            value={editComment}
                                            onChange={(e) => setEditComment(e.target.value)}
                                        />
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => void saveEdit(review._id)}
                                                className="btn btn-primary btn-sm"
                                            >
                                                Save
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditingId(null)}
                                                className="btn btn-outline btn-sm"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="mt-3 text-sm leading-relaxed text-ink">
                                        {review.comment}
                                    </p>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
