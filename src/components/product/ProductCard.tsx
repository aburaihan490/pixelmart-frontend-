'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Tag } from 'lucide-react';
import { StarRating } from '@/components/ui/Common';
import type { Product } from '@/lib/types';
import {
    discountPercent,
    effectivePrice,
    formatPrice,
    getPopulated,
} from '@/lib/utils';
import type { Category, SellerInfo } from '@/lib/types';

export function ProductCard({
    product,
    index = 0,
}: {
    product: Product;
    index?: number;
}) {
    const reduced = useReducedMotion();
    const category = getPopulated<Category>(product.category);
    const seller = getPopulated<SellerInfo>(product.seller);
    const discount = discountPercent(product);

    return (
        <motion.article
            className="card-surface group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg"
            initial={reduced ? undefined : { opacity: 0, y: 18 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            whileHover={reduced ? undefined : { y: -4 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25) }}
        >
            <Link
                href={`/products/${product._id}`}
                className="relative block aspect-[4/3] overflow-hidden bg-surface-soft"
            >
                {product.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={product.thumbnail}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted/40">
                        <Tag size={30} />
                    </div>
                )}
                {discount > 0 && (
                    <span className="absolute left-3 top-3 rounded-lg bg-accent px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                        -{discount}%
                    </span>
                )}
                <span className="absolute right-3 top-3 rounded-lg border border-white/60 bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-strong backdrop-blur">
                    {product.fileType || 'Asset'}
                </span>
            </Link>

            <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] font-bold uppercase tracking-wider text-primary">
                        {category?.name || 'Digital Asset'}
                    </span>
                    <StarRating value={product.rating || 0} size={12} showValue />
                </div>

                <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] font-display text-[1.02rem] font-bold leading-snug text-ink-strong">
                    <Link href={`/products/${product._id}`} className="hover:text-primary">
                        {product.name}
                    </Link>
                </h3>

                <p className="mt-1 text-xs text-muted">
                    by {seller?.name || 'PixelMart Creator'}
                </p>

                <div className="mt-auto flex items-end justify-between gap-2 pt-4">
                    <div>
                        <p className="font-display text-lg font-bold text-ink-strong">
                            {formatPrice(effectivePrice(product))}
                        </p>
                        {product.discountPrice &&
                            product.discountPrice < product.regularPrice && (
                                <p className="text-xs text-muted line-through">
                                    {formatPrice(product.regularPrice)}
                                </p>
                            )}
                    </div>
                    <Link
                        href={`/products/${product._id}`}
                        className="btn btn-outline btn-sm"
                    >
                        View Details <ArrowUpRight size={14} />
                    </Link>
                </div>
            </div>
        </motion.article>
    );
}
