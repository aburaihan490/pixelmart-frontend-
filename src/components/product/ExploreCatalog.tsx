'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { catalogApi, unwrapList } from '@/lib/api';
import { FILE_TYPES, PRODUCT_SORT_OPTIONS } from '@/lib/constants';
import type { Category, Product, ProductQuery } from '@/lib/types';
import { PageHeader, Pagination } from '@/components/ui/Common';
import { ProductGrid } from './ProductGrid';

const PAGE_SIZE = 9;

export function ExploreCatalog() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [categories, setCategories] = useState<Category[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [meta, setMeta] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showFilters, setShowFilters] = useState(false);

    const params = useMemo(() => {
        const get = (key: string) => searchParams.get(key) || '';
        return {
            q: get('q'),
            category: get('category'),
            minPrice: get('minPrice'),
            maxPrice: get('maxPrice'),
            rating: get('rating') || get('minRating'),
            fileType: get('fileType'),
            sort: get('sort') || 'newest',
            page: Number(get('page')) || 1,
        };
    }, [searchParams]);

    const [draft, setDraft] = useState({
        q: params.q,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
    });
    useEffect(() => {
        void Promise.resolve().then(() =>
            setDraft({ q: params.q, minPrice: params.minPrice, maxPrice: params.maxPrice }),
        );
    }, [params.q, params.minPrice, params.maxPrice]);

    useEffect(() => {
        catalogApi
            .getCategories()
            .then(setCategories)
            .catch(() => setCategories([]));
    }, []);

    const updateParams = useCallback(
        (updates: Record<string, string | number | undefined>) => {
            const next = new URLSearchParams(searchParams.toString());
            Object.entries(updates).forEach(([key, value]) => {
                if (value === undefined || value === '' || value === 'newest' || value === 1) {
                    next.delete(key);
                } else {
                    next.set(key, String(value));
                }
            });
            if (!('page' in updates)) next.delete('page');
            const query = next.toString();
            router.push(query ? `/explore-products?${query}` : '/explore-products');
        },
        [router, searchParams],
    );

    useEffect(() => {
        let active = true;
        void Promise.resolve().then(async () => {
        setLoading(true);
        setError(null);

        const query: ProductQuery = {
            page: params.page,
            limit: PAGE_SIZE,
            sort: params.sort as ProductQuery['sort'],
        };
        if (params.q) query.search = params.q;
        if (params.category) query.category = params.category;
        if (params.minPrice) query.minPrice = Number(params.minPrice);
        if (params.maxPrice) query.maxPrice = Number(params.maxPrice);
        if (params.rating) {
            query.minRating = Number(params.rating);
            query.rating = Number(params.rating);
        }
        if (params.fileType) query.fileType = params.fileType;

        catalogApi
            .getProducts(query)
            .then((data) => {
                if (!active) return;
                const { items, meta: pageMeta } = unwrapList(data);
                // Compatibility layer for backends still implementing server-side
                // rating / fileType / best_selling filters.
                let filtered = items;
                if (params.rating) {
                    const min = Number(params.rating);
                    const matching = items.filter((p) => (p.rating || 0) >= min);
                    if (matching.length) filtered = matching;
                }
                if (params.fileType) {
                    const type = params.fileType.toLowerCase();
                    const matching = items.filter((p) =>
                        (p.fileType || '').toLowerCase().includes(type),
                    );
                    if (matching.length) filtered = matching;
                }
                if (params.sort === 'best_selling') {
                    filtered = [...filtered].sort(
                        (a, b) => (b.totalSales || 0) - (a.totalSales || 0),
                    );
                }
                setProducts(filtered);
                setMeta(pageMeta);
            })
            .catch((err) => {
                if (!active) return;
                setProducts([]);
                setError(err instanceof Error ? err.message : 'Failed to load products');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        });
        return () => {
            active = false;
        };
    }, [params]);

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        updateParams({ q: draft.q.trim(), minPrice: draft.minPrice, maxPrice: draft.maxPrice });
    };

    const clearAll = () => {
        setDraft({ q: '', minPrice: '', maxPrice: '' });
        router.push('/explore-products');
    };

    const activeFilters = [
        params.q && { key: 'q', label: `Search: “${params.q}”` },
        params.category && {
            key: 'category',
            label: categories.find((c) => c._id === params.category)?.name || 'Category',
        },
        params.minPrice && { key: 'minPrice', label: `Min ৳${params.minPrice}` },
        params.maxPrice && { key: 'maxPrice', label: `Max ৳${params.maxPrice}` },
        params.rating && { key: 'rating', label: `${params.rating}★ & up` },
        params.fileType && { key: 'fileType', label: params.fileType.toUpperCase() },
    ].filter(Boolean) as Array<{ key: string; label: string }>;

    return (
        <div className="container-page py-10 md:py-14">
            <PageHeader
                eyebrow="Marketplace Catalog"
                title="Explore Products"
                description="Search, filter, and sort approved digital assets — all powered by the backend."
            />

            <div className="mt-8 grid gap-8 lg:grid-cols-[270px_1fr]">
                <aside
                    className={`${
                        showFilters ? 'block' : 'hidden'
                    } lg:block`}
                >
                    <div className="card-surface sticky top-[94px] p-5">
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider">
                                <SlidersHorizontal size={16} className="text-primary" />
                                Filters
                            </h2>
                            <button
                                type="button"
                                onClick={clearAll}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                            >
                                <RotateCcw size={12} /> Reset
                            </button>
                        </div>

                        <form onSubmit={submitSearch} className="space-y-5">
                            <div>
                                <label className="field-label" htmlFor="explore-q">
                                    Search keyword
                                </label>
                                <div className="relative">
                                    <Search
                                        size={15}
                                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                                    />
                                    <input
                                        id="explore-q"
                                        className="field-input !pl-9"
                                        value={draft.q}
                                        onChange={(e) =>
                                            setDraft((d) => ({ ...d, q: e.target.value }))
                                        }
                                        placeholder="Name, tag, creator…"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="field-label" htmlFor="explore-category">
                                    Category
                                </label>
                                <select
                                    id="explore-category"
                                    className="field-input"
                                    value={params.category}
                                    onChange={(e) =>
                                        updateParams({ category: e.target.value })
                                    }
                                >
                                    <option value="">All categories</option>
                                    {categories.map((category) => (
                                        <option key={category._id} value={category._id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="field-label" htmlFor="explore-min">
                                        Min price
                                    </label>
                                    <input
                                        id="explore-min"
                                        type="number"
                                        min={0}
                                        className="field-input"
                                        placeholder="0"
                                        value={draft.minPrice}
                                        onChange={(e) =>
                                            setDraft((d) => ({
                                                ...d,
                                                minPrice: e.target.value,
                                            }))
                                        }
                                    />
                                </div>
                                <div>
                                    <label className="field-label" htmlFor="explore-max">
                                        Max price
                                    </label>
                                    <input
                                        id="explore-max"
                                        type="number"
                                        min={0}
                                        className="field-input"
                                        placeholder="Any"
                                        value={draft.maxPrice}
                                        onChange={(e) =>
                                            setDraft((d) => ({
                                                ...d,
                                                maxPrice: e.target.value,
                                            }))
                                        }
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="field-label" htmlFor="explore-rating">
                                    Minimum rating
                                </label>
                                <select
                                    id="explore-rating"
                                    className="field-input"
                                    value={params.rating}
                                    onChange={(e) =>
                                        updateParams({ rating: e.target.value })
                                    }
                                >
                                    <option value="">Any rating</option>
                                    {[4.5, 4, 3, 2, 1].map((rating) => (
                                        <option key={rating} value={rating}>
                                            {rating}★ &amp; up
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="field-label" htmlFor="explore-filetype">
                                    File type
                                </label>
                                <select
                                    id="explore-filetype"
                                    className="field-input"
                                    value={params.fileType}
                                    onChange={(e) =>
                                        updateParams({ fileType: e.target.value })
                                    }
                                >
                                    <option value="">All file types</option>
                                    {FILE_TYPES.map((type) => (
                                        <option key={type} value={type}>
                                            {type.toUpperCase()}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button type="submit" className="btn btn-primary btn-block">
                                Apply Filters
                            </button>
                        </form>
                    </div>
                </aside>

                <div>
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setShowFilters((v) => !v)}
                                className="btn btn-outline btn-sm lg:hidden"
                            >
                                <Filter size={15} /> Filters
                            </button>
                            <p className="text-sm text-muted">
                                {loading
                                    ? 'Loading results…'
                                    : `${meta.total} ${
                                          meta.total === 1 ? 'product' : 'products'
                                      } found`}
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <label
                                htmlFor="explore-sort"
                                className="text-xs font-semibold text-muted"
                            >
                                Sort by
                            </label>
                            <select
                                id="explore-sort"
                                className="field-input !w-auto !py-2 !text-xs"
                                value={params.sort}
                                onChange={(e) =>
                                    updateParams({ sort: e.target.value })
                                }
                            >
                                {PRODUCT_SORT_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {activeFilters.length > 0 && (
                        <div className="mb-6 flex flex-wrap items-center gap-2">
                            {activeFilters.map((filter) => (
                                <button
                                    key={filter.key}
                                    type="button"
                                    onClick={() => updateParams({ [filter.key]: '' })}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink hover:border-primary"
                                >
                                    {filter.label}
                                    <X size={12} />
                                </button>
                            ))}
                            <button
                                type="button"
                                onClick={clearAll}
                                className="text-xs font-semibold text-primary hover:underline"
                            >
                                Clear all
                            </button>
                        </div>
                    )}

                    {error && (
                        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                            {error}
                        </div>
                    )}

                    <ProductGrid
                        products={products}
                        loading={loading}
                        emptyTitle="No matching products"
                        emptyDescription="Try a different keyword, widen the price range, or clear a filter."
                    />

                    <Pagination
                        page={meta.page}
                        totalPages={meta.totalPages}
                        onChange={(page) => updateParams({ page })}
                    />
                </div>
            </div>
        </div>
    );
}
