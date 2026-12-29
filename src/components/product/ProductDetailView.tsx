'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
    ArrowLeft,
    CalendarClock,
    FileArchive,
    HardDrive,
    ShoppingBag,
    Store,
    Tag,
    UserRound,
    Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCart } from '@/components/providers/CartProvider';
import { PageHeader, StarRating, StatusBadge } from '@/components/ui/Common';
import { ReviewsSection } from './ReviewsSection';
import { AiRecommendations } from './AiRecommendations';
import type { Category, Product, SellerInfo } from '@/lib/types';
import {
    discountPercent,
    effectivePrice,
    formatDate,
    formatFileSize,
    formatPrice,
    getPopulated,
} from '@/lib/utils';

export function ProductDetailView({ product }: { product: Product }) {
    const router = useRouter();
    const { user, isAuthenticated } = useAuth();
    const { add } = useCart();
    const [activeImage, setActiveImage] = useState(product.thumbnail);
    const [busy, setBusy] = useState<'cart' | 'buy' | null>(null);

    const category = getPopulated<Category>(product.category);
    const seller = getPopulated<SellerInfo>(product.seller);
    const sellerId = seller?._id || (typeof product.seller === 'string' ? product.seller : '');
    const finalPrice = effectivePrice(product);
    const discount = product.discountPrice &&
        product.discountPrice < product.regularPrice
        ? product.regularPrice - product.discountPrice
        : 0;
    const discountPct = discountPercent(product);
    const images = [product.thumbnail, ...(product.previewImages || [])].filter(Boolean);

    const requireBuyer = (): boolean => {
        if (!isAuthenticated) {
            toast.info('Please log in to purchase this product');
            router.push(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
            return false;
        }
        if (user?.role !== 'buyer') {
            toast.error('Only buyer accounts can purchase products');
            return false;
        }
        return true;
    };

    const handleAdd = async (goToCheckout: boolean) => {
        if (!requireBuyer()) return;
        setBusy(goToCheckout ? 'buy' : 'cart');
        const ok = await add(product._id, 1);
        setBusy(null);
        if (ok && goToCheckout) router.push('/checkout');
    };

    return (
        <div className="container-page py-10 md:py-14">
            <Link
                href="/explore-products"
                className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink-strong"
            >
                <ArrowLeft size={15} /> Back to Explore
            </Link>

            <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
                <div>
                    <div className="overflow-hidden rounded-2xl border border-line bg-surface-soft">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={activeImage}
                            alt={product.name}
                            className="aspect-[4/3] w-full object-cover"
                        />
                    </div>
                    {images.length > 1 && (
                        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                            {images.map((src, index) => (
                                <button
                                    key={`${src}-${index}`}
                                    type="button"
                                    onClick={() => setActiveImage(src)}
                                    className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 ${
                                        activeImage === src
                                            ? 'border-primary'
                                            : 'border-line opacity-75 hover:opacity-100'
                                    }`}
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={src}
                                        alt={`${product.name} preview ${index + 1}`}
                                        className="h-full w-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="badge bg-primary-soft text-primary border-indigo-200">
                            {category?.name || 'Digital Asset'}
                        </span>
                        <StatusBadge status={product.status} />
                        {discountPct > 0 && (
                            <span className="badge bg-accent-soft text-accent border-orange-200">
                                Save {discountPct}%
                            </span>
                        )}
                    </div>

                    <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-ink-strong sm:text-4xl">
                        {product.name}
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                        {product.shortDescription}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
                        <StarRating value={product.rating || 0} size={16} showValue />
                        <span className="text-muted">
                            {product.totalSales || 0} sales
                        </span>
                        {seller && (
                            <Link
                                href={`/creators/${sellerId}`}
                                className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                            >
                                <UserRound size={15} /> {seller.name}
                            </Link>
                        )}
                    </div>

                    <div className="card-surface mt-7 p-6">
                        <div className="flex items-end gap-3">
                            <p className="font-display text-3xl font-bold text-ink-strong">
                                {formatPrice(finalPrice)}
                            </p>
                            {discount > 0 && (
                                <p className="pb-1 text-sm text-muted line-through">
                                    {formatPrice(product.regularPrice)}
                                </p>
                            )}
                        </div>

                        <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
                            <div className="flex justify-between text-muted">
                                <span>Subtotal</span>
                                <span>{formatPrice(product.regularPrice)}</span>
                            </div>
                            <div className="flex justify-between text-emerald-700">
                                <span>Applicable Discount</span>
                                <span>
                                    {discount > 0 ? `−${formatPrice(discount)}` : '৳0'}
                                </span>
                            </div>
                            <div className="flex justify-between border-t border-line pt-2 font-bold text-ink-strong">
                                <span>Final Amount</span>
                                <span className="font-display text-base">
                                    {formatPrice(finalPrice)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-5 grid gap-2 sm:grid-cols-2">
                            <button
                                type="button"
                                disabled={busy !== null}
                                onClick={() => void handleAdd(false)}
                                className="btn btn-outline"
                            >
                                <ShoppingBag size={16} />
                                {busy === 'cart' ? 'Adding…' : 'Add to Cart'}
                            </button>
                            <button
                                type="button"
                                disabled={busy !== null}
                                onClick={() => void handleAdd(true)}
                                className="btn btn-primary"
                            >
                                <Zap size={16} />
                                {busy === 'buy' ? 'Redirecting…' : 'Buy Now'}
                            </button>
                        </div>
                        <p className="mt-3 text-center text-[11px] text-muted">
                            Guests are redirected to login and returned here afterward.
                        </p>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="card-surface flex items-center gap-3 p-4">
                            <FileArchive size={18} className="text-primary" />
                            <div>
                                <p className="text-[11px] text-muted">File type</p>
                                <p className="text-sm font-bold uppercase">
                                    {product.fileType || 'Digital file'}
                                </p>
                            </div>
                        </div>
                        <div className="card-surface flex items-center gap-3 p-4">
                            <HardDrive size={18} className="text-primary" />
                            <div>
                                <p className="text-[11px] text-muted">File size</p>
                                <p className="text-sm font-bold">
                                    {formatFileSize(product.fileSize)}
                                </p>
                            </div>
                        </div>
                        <div className="card-surface flex items-center gap-3 p-4">
                            <CalendarClock size={18} className="text-primary" />
                            <div>
                                <p className="text-[11px] text-muted">Last updated</p>
                                <p className="text-sm font-bold">
                                    {formatDate(product.updatedAt || product.createdAt)}
                                </p>
                            </div>
                        </div>
                        <Link
                            href={`/creators/${sellerId}`}
                            className="card-surface flex items-center gap-3 p-4 hover:border-primary"
                        >
                            <Store size={18} className="text-primary" />
                            <div>
                                <p className="text-[11px] text-muted">Creator</p>
                                <p className="truncate text-sm font-bold">
                                    {seller?.name || 'View profile'}
                                </p>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="mt-14 grid gap-10 lg:grid-cols-[1.5fr_0.5fr]">
                <div>
                    <h2 className="font-display text-2xl font-bold">
                        About this product
                    </h2>
                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">
                        {product.description}
                    </p>

                    {product.tags && product.tags.length > 0 && (
                        <div className="mt-7">
                            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                                <Tag size={14} /> Tags
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {product.tags.map((tag) => (
                                    <Link
                                        key={tag}
                                        href={`/explore-products?q=${encodeURIComponent(tag)}`}
                                        className="rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink hover:border-primary hover:text-primary"
                                    >
                                        {tag}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="card-surface h-fit p-6">
                    <p className="section-eyebrow">Creator</p>
                    <h3 className="mt-2 font-display text-lg font-bold">
                        {seller?.name || 'PixelMart Creator'}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                        Independent creator publishing verified digital assets on
                        PixelMart.
                    </p>
                    {sellerId && (
                        <Link
                            href={`/creators/${sellerId}`}
                            className="btn btn-outline btn-sm btn-block mt-5"
                        >
                            View Public Profile
                        </Link>
                    )}
                </div>
            </div>

            <ReviewsSection productId={product._id} />

            <AiRecommendations
                defaultQuery={`${category?.name || 'digital'} ${product.tags?.slice(0, 2).join(' ') || ''}`.trim()}
                title="Similar AI Recommendations"
                description="Discover related assets tailored to this product's category and tags."
            />
        </div>
    );
}
