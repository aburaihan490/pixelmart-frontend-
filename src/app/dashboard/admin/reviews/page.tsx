'use client';

import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, PageHeader, StarRating } from '@/components/ui/Common';
import { Modal } from '@/components/ui/Modal';
import { reviewApi, unwrapList } from '@/lib/api';
import type { AuthUser, Product, Review } from '@/lib/types';
import { formatDate, getPopulated } from '@/lib/utils';

export default function AdminReviewsPage() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [removing, setRemoving] = useState<Review | null>(null);
    const [reason, setReason] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await reviewApi.all();
            setReviews(unwrapList(data).items);
        } catch {
            setReviews([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void Promise.resolve().then(load);
    }, [load]);

    const remove = async () => {
        if (!removing || reason.trim().length < 3) {
            toast.error('A moderation reason is required');
            return;
        }
        try {
            await reviewApi.moderateDelete(removing._id, reason.trim());
            toast.success('Review removed with moderation reason');
            setRemoving(null);
            setReason('');
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Moderation failed');
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Admin" title="Review Management" description="Moderate rule-violating reviews with a recorded reason." />

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl bg-surface-soft" />
            ) : reviews.length === 0 ? (
                <EmptyState title="No reviews yet" description="Customer reviews will appear here." />
            ) : (
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Reviewer</th>
                                <th>Product</th>
                                <th>Rating</th>
                                <th>Comment</th>
                                <th>Date</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reviews.map((review) => {
                                const reviewer = getPopulated<AuthUser>(review.user) ||
                                    getPopulated<AuthUser>(review.buyer);
                                const product = getPopulated<Product>(review.product);
                                return (
                                    <tr key={review._id}>
                                        <td className="font-semibold">{reviewer?.name || review.reviewerName || 'Buyer'}</td>
                                        <td className="max-w-[180px] truncate">{product?.name || '—'}</td>
                                        <td><StarRating value={review.rating} size={13} /></td>
                                        <td className="max-w-[280px] truncate">{review.comment}</td>
                                        <td>{formatDate(review.createdAt)}</td>
                                        <td>
                                            <button type="button" className="btn btn-danger btn-sm !p-2" onClick={() => { setRemoving(review); setReason(''); }} title="Remove review">
                                                <Trash2 size={15} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={Boolean(removing)} onClose={() => setRemoving(null)} title="Remove Review">
                <div className="space-y-4">
                    <p className="text-sm text-muted">Provide an appropriate moderation reason before removing this review.</p>
                    <textarea rows={3} className="field-input resize-y" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Spam or abusive content" />
                    <button type="button" className="btn btn-danger" onClick={() => void remove()}>Confirm Removal</button>
                </div>
            </Modal>
        </div>
    );
}
