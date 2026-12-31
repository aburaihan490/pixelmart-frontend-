'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, PageHeader, Pagination, StatusBadge } from '@/components/ui/Common';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/components/providers/AuthProvider';
import { catalogApi, sellerApi, unwrapList } from '@/lib/api';
import type { Category, Product, ProductStatus } from '@/lib/types';
import { formatDate, formatPrice, getPopulated } from '@/lib/utils';

export default function SellerProductsPage() {
    const { user } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState<Product | null>(null);
    const [editForm, setEditForm] = useState({
        name: '',
        category: '',
        regularPrice: 0,
        discountPrice: '',
        shortDescription: '',
        description: '',
    });
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const data = await sellerApi.myProducts({
                page,
                limit: 12,
                ...(statusFilter ? { status: statusFilter as ProductStatus } : {}),
            });
            const result = unwrapList(data);
            setProducts(result.items);
            setTotalPages(result.meta.totalPages);
            setTotal(result.meta.total);
        } catch (error) {
            setProducts([]);
            toast.error(error instanceof Error ? error.message : 'Could not load your products');
        } finally {
            setLoading(false);
        }
    }, [user, page, statusFilter]);

    useEffect(() => {
        void Promise.resolve().then(load);
    }, [load]);

    useEffect(() => {
        catalogApi
            .getCategories()
            .then((data) => setCategories(Array.isArray(data) ? data : []))
            .catch(() => setCategories([]));
    }, []);

    const openEdit = (product: Product) => {
        setEditing(product);
        setEditForm({
            name: product.name,
            category: getPopulated<Category>(product.category)?._id || '',
            regularPrice: product.regularPrice,
            discountPrice: product.discountPrice ? String(product.discountPrice) : '',
            shortDescription: product.shortDescription,
            description: product.description,
        });
    };

    const saveEdit = async () => {
        if (!editing) return;
        setSaving(true);
        try {
            await sellerApi.updateProduct(editing._id, {
                name: editForm.name.trim(),
                ...(editForm.category ? { category: editForm.category } : {}),
                regularPrice: Number(editForm.regularPrice),
                ...(editForm.discountPrice
                    ? { discountPrice: Number(editForm.discountPrice) }
                    : {}),
                shortDescription: editForm.shortDescription.trim(),
                description: editForm.description.trim(),
            });
            toast.success('Product updated and returned to pending for re-approval');
            setEditing(null);
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Update failed');
        } finally {
            setSaving(false);
        }
    };

    const remove = async (id: string) => {
        if (!window.confirm('Delete this product? This cannot be undone.')) return;
        try {
            await sellerApi.deleteProduct(id);
            toast.success('Product deleted');
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Delete failed');
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Seller"
                title="My Products"
                description="Manage your listings, inspect rejection reasons, and update or delete your own products."
                action={<Link href="/dashboard/seller/products/add" className="btn btn-primary">Add Product</Link>}
            />

            <div className="flex flex-wrap items-center gap-3">
                <select className="field-input !w-auto !py-2 !text-xs" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
                    <option value="">All statuses</option>
                    {['approved', 'pending', 'rejected', 'archived'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <span className="text-xs text-muted">{total} product(s)</span>
            </div>

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl bg-surface-soft" />
            ) : products.length === 0 ? (
                <EmptyState title="No products found" description="Add your first digital product to start selling." actionHref="/dashboard/seller/products/add" actionLabel="Add Product" />
            ) : (
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Sales</th>
                                <th>Rating</th>
                                <th>Status</th>
                                <th>Created</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => {
                                const cat = getPopulated<Category>(product.category);
                                return (
                                    <tr key={product._id}>
                                        <td>
                                            <p className="max-w-[220px] truncate font-semibold">{product.name}</p>
                                            {product.rejectionReason && product.status === 'rejected' && (
                                                <p className="mt-1 max-w-[220px] text-[11px] text-rose-600">
                                                    Reason: {product.rejectionReason}
                                                </p>
                                            )}
                                        </td>
                                        <td>{cat?.name || '—'}</td>
                                        <td className="font-semibold">{formatPrice(product.discountPrice ?? product.regularPrice)}</td>
                                        <td>{product.totalSales || 0}</td>
                                        <td>{(product.rating || 0).toFixed(1)} ★</td>
                                        <td><StatusBadge status={product.status} /></td>
                                        <td>{formatDate(product.createdAt)}</td>
                                        <td>
                                            <div className="flex items-center gap-1">
                                                <Link href={`/products/${product._id}`} className="btn btn-ghost btn-sm !p-2" title="View details"><Eye size={15} /></Link>
                                                <button type="button" className="btn btn-ghost btn-sm !p-2" onClick={() => openEdit(product)} title="Edit"><Pencil size={15} /></button>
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

            <Pagination page={page} totalPages={totalPages} onChange={setPage} />

            <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Update Product">
                <div className="space-y-4">
                    <div>
                        <label className="field-label">Product name</label>
                        <input className="field-input" value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
                    </div>
                    <div>
                        <label className="field-label">Category</label>
                        <select
                            className="field-input"
                            value={editForm.category}
                            onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}
                        >
                            <option value="">Select a category</option>
                            {categories.map((c) => (
                                <option key={c._id} value={c._id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="field-label">Regular price</label>
                            <input type="number" min={0} className="field-input" value={editForm.regularPrice} onChange={(e) => setEditForm((f) => ({ ...f, regularPrice: Number(e.target.value) }))} />
                        </div>
                        <div>
                            <label className="field-label">Discount price</label>
                            <input type="number" min={0} className="field-input" value={editForm.discountPrice} onChange={(e) => setEditForm((f) => ({ ...f, discountPrice: e.target.value }))} />
                        </div>
                    </div>
                    <div>
                        <label className="field-label">Short description</label>
                        <input className="field-input" value={editForm.shortDescription} onChange={(e) => setEditForm((f) => ({ ...f, shortDescription: e.target.value }))} />
                    </div>
                    <div>
                        <label className="field-label">Full description</label>
                        <textarea rows={4} className="field-input resize-y" value={editForm.description} onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))} />
                    </div>
                    <div className="flex gap-2">
                        <button type="button" disabled={saving} className="btn btn-primary" onClick={() => void saveEdit()}>{saving ? 'Saving…' : 'Save & Resubmit'}</button>
                        <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
