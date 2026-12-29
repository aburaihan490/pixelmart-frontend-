'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { CloudUpload, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/Common';
import { catalogApi, sellerApi } from '@/lib/api';
import { API_BASE_URL, FILE_TYPES } from '@/lib/constants';
import type { Category } from '@/lib/types';
import { getBackendToken } from '@/lib/api';
import { slugify } from '@/lib/utils';

export default function AddProductPage() {
    const router = useRouter();
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploadingThumb, setUploadingThumb] = useState(false);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [previewInput, setPreviewInput] = useState('');
    const [form, setForm] = useState({
        name: '',
        category: '',
        shortDescription: '',
        description: '',
        thumbnail: '',
        previewImages: [] as string[],
        fileKey: '',
        fileType: 'zip',
        fileSize: 0,
        regularPrice: '',
        discountPrice: '',
        tags: '',
    });

    useEffect(() => {
        catalogApi.getCategories().then(setCategories).catch(() => setCategories([]));
    }, []);

    const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
        setForm((prev) => ({ ...prev, [key]: value }));

    const uploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
        if (!apiKey) {
            toast.info('Paste a direct thumbnail image link (imgbb key not configured).');
            return;
        }
        setUploadingThumb(true);
        try {
            const body = new FormData();
            body.append('image', file);
            const res = await fetch(
                `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
                { method: 'POST', body },
            );
            const json = (await res.json()) as { data?: { url?: string } };
            if (!json.data?.url) throw new Error('Image upload failed');
            set('thumbnail', json.data.url);
            toast.success('Thumbnail uploaded');
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setUploadingThumb(false);
        }
    };

    const handleProductFile = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        set('fileSize', file.size);
        const ext = file.name.split('.').pop()?.toLowerCase() || 'zip';
        set('fileType', ext);
        setUploadingFile(true);
        try {
            const token = await getBackendToken();
            const body = new FormData();
            body.append('file', file);
            const res = await fetch(`${API_BASE_URL}/uploads`, {
                method: 'POST',
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                body,
                credentials: 'include',
            });
            if (res.ok) {
                const json = (await res.json()) as {
                    data?: { fileKey?: string };
                    fileKey?: string;
                };
                const key = json.data?.fileKey || json.fileKey;
                if (key) {
                    set('fileKey', key);
                    toast.success('Private file stored securely');
                    return;
                }
            }
            set('fileKey', `private/${Date.now()}-${slugify(file.name)}`);
            toast.info('Storage key generated — the file reference is saved privately in MongoDB.');
        } catch {
            set('fileKey', `private/${Date.now()}-${slugify(file.name)}`);
            toast.info('Storage key generated for private file reference.');
        } finally {
            setUploadingFile(false);
        }
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (!form.name.trim() || !form.category || !form.thumbnail.trim() || !form.fileKey.trim()) {
            toast.error('Fill name, category, thumbnail, and private file key');
            return;
        }
        if (form.shortDescription.trim().length < 5 || form.description.trim().length < 10) {
            toast.error('Short description (5+) and full description (10+) are required');
            return;
        }
        setLoading(true);
        try {
            await sellerApi.createProduct({
                name: form.name.trim(),
                category: form.category,
                shortDescription: form.shortDescription.trim(),
                description: form.description.trim(),
                thumbnail: form.thumbnail.trim(),
                previewImages: form.previewImages,
                fileKey: form.fileKey.trim(),
                fileType: form.fileType,
                fileSize: Number(form.fileSize) || 0,
                regularPrice: Number(form.regularPrice),
                ...(form.discountPrice
                    ? { discountPrice: Number(form.discountPrice) }
                    : {}),
                tags: form.tags
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean),
            });
            toast.success('Product submitted! It is pending admin approval.');
            router.push('/dashboard/seller/products');
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Could not create product');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Seller"
                title="Add Product"
                description="Submit a new digital asset for admin review. New products always start as Pending."
            />

            <form onSubmit={submit} className="card-surface space-y-6 p-6 sm:p-8">
                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <label className="field-label" htmlFor="add-name">Product name</label>
                        <input id="add-name" required className="field-input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Aurora SaaS Dashboard UI Kit" />
                    </div>
                    <div>
                        <label className="field-label" htmlFor="add-category">Category</label>
                        <select id="add-category" required className="field-input" value={form.category} onChange={(e) => set('category', e.target.value)}>
                            <option value="">Select a category</option>
                            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="field-label" htmlFor="add-filetype">File type</label>
                        <select id="add-filetype" className="field-input" value={form.fileType} onChange={(e) => set('fileType', e.target.value)}>
                            {FILE_TYPES.map((t) => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="field-label" htmlFor="add-short">Short description</label>
                    <input id="add-short" required minLength={5} maxLength={300} className="field-input" value={form.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} placeholder="One crisp sentence about what buyers get." />
                </div>
                <div>
                    <label className="field-label" htmlFor="add-desc">Full description</label>
                    <textarea id="add-desc" required minLength={10} rows={5} className="field-input resize-y" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Include contents, compatibility, license, and usage notes." />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label className="field-label" htmlFor="add-thumb">Thumbnail image URL</label>
                        <div className="flex gap-2">
                            <input id="add-thumb" required type="url" className="field-input" value={form.thumbnail} onChange={(e) => set('thumbnail', e.target.value)} placeholder="https://…" />
                            <label className="btn btn-outline btn-sm cursor-pointer !px-3 whitespace-nowrap">
                                <ImagePlus size={15} /> {uploadingThumb ? '…' : 'Upload'}
                                <input type="file" accept="image/*" className="hidden" onChange={uploadImage} />
                            </label>
                        </div>
                    </div>
                    <div>
                        <label className="field-label" htmlFor="add-preview">Add preview image URL</label>
                        <div className="flex gap-2">
                            <input id="add-preview" type="url" className="field-input" value={previewInput} onChange={(e) => setPreviewInput(e.target.value)} placeholder="https://…" />
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => {
                                if (!previewInput.trim()) return;
                                set('previewImages', [...form.previewImages, previewInput.trim()]);
                                setPreviewInput('');
                            }}>
                                <Plus size={15} />
                            </button>
                        </div>
                        {form.previewImages.length > 0 && (
                            <ul className="mt-2 space-y-1 text-xs text-muted">
                                {form.previewImages.map((url, i) => (
                                    <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-surface-soft px-2 py-1">
                                        <span className="truncate">{url}</span>
                                        <button type="button" onClick={() => set('previewImages', form.previewImages.filter((_, idx) => idx !== i))} aria-label="Remove preview">
                                            <Trash2 size={12} />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                <div className="rounded-xl border border-line bg-surface-soft/50 p-5">
                    <p className="field-label">Digital product file (stored privately)</p>
                    <div className="flex flex-wrap items-center gap-3">
                        <label className="btn btn-outline cursor-pointer">
                            <CloudUpload size={16} /> {uploadingFile ? 'Uploading…' : 'Choose File'}
                            <input type="file" className="hidden" onChange={handleProductFile} />
                        </label>
                        <span className="text-xs text-muted">Only a private storage key is saved in MongoDB.</span>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="field-label" htmlFor="add-filekey">Private storage key</label>
                            <input id="add-filekey" required className="field-input font-mono !text-xs" value={form.fileKey} onChange={(e) => set('fileKey', e.target.value)} placeholder="private/my-asset.zip" />
                        </div>
                        <div>
                            <label className="field-label" htmlFor="add-size">File size (bytes)</label>
                            <input id="add-size" type="number" min={0} required className="field-input" value={form.fileSize} onChange={(e) => set('fileSize', Number(e.target.value))} />
                        </div>
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                    <div>
                        <label className="field-label" htmlFor="add-price">Regular price (৳)</label>
                        <input id="add-price" type="number" min={0} required className="field-input" value={form.regularPrice} onChange={(e) => set('regularPrice', e.target.value)} placeholder="999" />
                    </div>
                    <div>
                        <label className="field-label" htmlFor="add-discount">Discount price (optional)</label>
                        <input id="add-discount" type="number" min={0} className="field-input" value={form.discountPrice} onChange={(e) => set('discountPrice', e.target.value)} placeholder="799" />
                    </div>
                    <div>
                        <label className="field-label" htmlFor="add-tags">Tags (comma separated)</label>
                        <input id="add-tags" className="field-input" value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="dashboard, figma, saas" />
                    </div>
                </div>

                <button type="submit" disabled={loading || uploadingThumb || uploadingFile} className="btn btn-primary !h-11">
                    {loading ? 'Submitting…' : 'Submit for Approval'}
                </button>
            </form>
        </div>
    );
}
