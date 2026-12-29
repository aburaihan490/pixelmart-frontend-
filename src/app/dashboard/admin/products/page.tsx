'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Archive, Check, Eye, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, PageHeader, StatusBadge } from '@/components/ui/Common';
import { Modal } from '@/components/ui/Modal';
import { adminApi, sellerApi, unwrapList } from '@/lib/api';
import type { Category, Product, SellerInfo } from '@/lib/types';
import { formatDate, formatPrice, getPopulated } from '@/lib/utils';

export default function AdminProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [rejecting, setRejecting] = useState<Product | null>(null);
    const [reason, setReason] = useState('');
    const [viewing, setViewing] = useState<Product | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await adminApi.products({ limit: 100 });
            setProducts(unwrapList(data).items);
        } catch {
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void Promise.resolve().then(load);
        import('@/lib/api').then(({ catalogApi }) => catalogApi.getCategories().then(setCategories).catch(() => {}));
    }, [load]);

    const approve = async (id: string) => {
        try {
            await adminApi.approveProduct(id);
            toast.success('Product approved');
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Approval failed');
        }
    };

    const reject = async () => {
        if (!rejecting || reason.trim().length < 3) {
            toast.error('A rejection reason is required');
            return;
        }
        try {
            await adminApi.rejectProduct(rejecting._id, reason.trim());
            toast.success('Product rejected — reason visible to the seller');
            setRejecting(null);
            setReason('');
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Rejection failed');
        }
    };

    const archive = async (id: string) => {
        try {
            await adminApi.archiveProduct(id);
            toast.success('Product archived');
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Archive failed');
        }
    };

    const remove = async (id: string) => {
        if (!window.confirm('Permanently delete this product?')) return;
        try {
            await sellerApi.deleteProduct(id);
            toast.success('Product deleted');
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Delete failed');
        }
    };

    const filtered = products.filter((p) => {
        const categoryId = getPopulated<Category>(p.category)?._id || String(p.category);
        if (statusFilter && p.status !== statusFilter) return false;
        if (categoryFilter && categoryId !== categoryFilter) return false;
        return true;
    });

    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Admin" title="Product Management" description="Review pending submissions, approve or reject with reasons, archive, or delete." />

            <div className="flex flex-wrap gap-3">
                <select className="field-input !w-auto !py-2 !text-xs" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">All statuses</option>
                    {['pending', 'approved', 'rejected', 'archived'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select className="field-input !w-auto !py-2 !text-xs" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                    <option value="">All categories</option>
                    {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                <span className="self-center text-xs text-muted">{filtered.length} product(s)</span>
            </div>

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl bg-surface-soft" />
            ) : filtered.length === 0 ? (
                <EmptyState title="No products found" description="Adjust your filters to see more listings." />
            ) : (
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Seller</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Submitted</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((product) => {
                                const seller = getPopulated<SellerInfo>(product.seller);
                                const category = getPopulated<Category>(product.category);
                                return (
                                    <tr key={product._id}>
                                        <td className="max-w-[200px]">
                                            <p className="truncate font-semibold">{product.name}</p>
                                            {product.rejectionReason && (
                                                <p className="text-[11px] text-rose-600">Rejected: {product.rejectionReason}</p>
                                            )}
                                        </td>
                                        <td>{seller?.name || '—'}</td>
                                        <td>{category?.name || '—'}</td>
                                        <td>{formatPrice(product.discountPrice ?? product.regularPrice)}</td>
                                        <td><StatusBadge status={product.status} /></td>
                                        <td>{formatDate(product.createdAt)}</td>
                                        <td>
                                            <div className="flex flex-wrap items-center gap-1">
                                                <button type="button" className="btn btn-ghost btn-sm !p-2" onClick={() => setViewing(product)} title="View"><Eye size={15} /></button>
                                                {product.status !== 'approved' && (
                                                    <button type="button" className="btn btn-outline btn-sm !p-2 text-emerald-700" onClick={() => void approve(product._id)} title="Approve"><Check size={15} /></button>
                                                )}
                                                {product.status !== 'rejected' && (
                                                    <button type="button" className="btn btn-outline btn-sm !p-2 text-rose-600" onClick={() => { setRejecting(product); setReason(''); }} title="Reject"><X size={15} /></button>
                                                )}
                                                {product.status !== 'archived' && (
                                                    <button type="button" className="btn btn-ghost btn-sm !p-2" onClick={() => void archive(product._id)} title="Archive"><Archive size={15} /></button>
                                                )}
                                                <button type="button" className="btn btn-ghost btn-sm !p-2 text-rose-600" onClick={() => void remove(product._id)} title="Delete"><Trash2 size={15} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={Boolean(rejecting)} onClose={() => setRejecting(null)} title={`Reject ${rejecting?.name || 'Product'}`}>
                <div className="space-y-4">
                    <p className="text-sm text-muted">The seller will see this reason on their product.</p>
                    <textarea rows={3} className="field-input resize-y" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain why the listing was rejected" />
                    <button type="button" className="btn btn-danger" onClick={() => void reject()}>Confirm Rejection</button>
                </div>
            </Modal>

            <Modal open={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing?.name || 'Product'} maxWidth="max-w-2xl">
                {viewing && (
                    <div className="space-y-4 text-sm">
                        {viewing.thumbnail && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={viewing.thumbnail} alt={viewing.name} className="aspect-[16/9] w-full rounded-xl object-cover" />
                        )}
                        <p className="text-muted">{viewing.shortDescription}</p>
                        <p className="whitespace-pre-line leading-relaxed">{viewing.description}</p>
                        <div className="flex flex-wrap gap-4 rounded-xl bg-surface-soft/70 p-4 text-xs">
                            <span>Price: {formatPrice(viewing.regularPrice)}</span>
                            <span>File: {viewing.fileType}</span>
                            <span>Tags: {viewing.tags?.join(', ') || '—'}</span>
                            <span>Status: {viewing.status}</span>
                        </div>
                        <Link href={`/products/${viewing._id}`} className="btn btn-outline btn-sm">Open Public Page</Link>
                    </div>
                )}
            </Modal>
        </div>
    );
}
