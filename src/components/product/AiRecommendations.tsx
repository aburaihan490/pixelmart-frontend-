'use client';

import { useState, type FormEvent } from 'react';
import { Sparkles, WandSparkles } from 'lucide-react';
import { toast } from 'sonner';
import { catalogApi } from '@/lib/api';
import { ProductGrid } from './ProductGrid';
import type { Product } from '@/lib/types';

interface AiResponse {
    recommendations?: Array<{
        productId?: string;
        product?: Product;
        reason?: string;
        matchScore?: number;
    }>;
    items?: Product[];
    summary?: string;
}

export function AiRecommendations({
    defaultQuery,
    title = 'AI-Picked For You',
    description = 'Describe what you are building and get tailored digital asset suggestions.',
}: {
    defaultQuery?: string;
    title?: string;
    description?: string;
}) {
    const [query, setQuery] = useState(defaultQuery || '');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<Product[]>([]);
    const [reasons, setReasons] = useState<Record<string, string>>({});
    const [summary, setSummary] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [requested, setRequested] = useState(false);

    const fetchPicks = async (value: string) => {
        if (!value.trim()) {
            toast.error('Tell us what kind of asset you are looking for');
            return;
        }
        setLoading(true);
        setError(null);
        setRequested(true);
        try {
            const data: AiResponse = await catalogApi.getRecommendations(value.trim());
            const picks = (data.recommendations || [])
                .map((rec) => rec.product)
                .filter((p): p is Product => Boolean(p?._id));
            const items = picks.length ? picks : data.items || [];
            const nextReasons: Record<string, string> = {};
            (data.recommendations || []).forEach((rec) => {
                if (rec.product?._id && rec.reason) {
                    nextReasons[rec.product._id] = rec.reason;
                }
            });
            setResults(items);
            setReasons(nextReasons);
            setSummary(data.summary || '');
            if (items.length === 0) {
                setError('No matching recommendations right now. Try a broader query.');
            }
        } catch (err) {
            setResults([]);
            setError(
                err instanceof Error
                    ? `Recommendations unavailable: ${err.message}`
                    : 'AI recommendation service is temporarily unavailable',
            );
        } finally {
            setLoading(false);
        }
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        void fetchPicks(query);
    };

    return (
        <section className="card-surface mt-12 p-6 sm:p-8">
            <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Sparkles size={19} />
                </span>
                <div>
                    <p className="section-eyebrow">AI Assistant</p>
                    <h2 className="mt-1 font-display text-xl font-bold">{title}</h2>
                    <p className="mt-1 text-sm text-muted">{description}</p>
                </div>
            </div>

            <form onSubmit={submit} className="mt-5 flex flex-col gap-2 sm:flex-row">
                <input
                    className="field-input flex-1"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. minimal SaaS dashboard UI kit in Figma"
                    aria-label="Describe what you need"
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-accent"
                >
                    <WandSparkles size={16} />
                    {loading ? 'Finding picks…' : 'Get Recommendations'}
                </button>
            </form>

            {loading && (
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-64 animate-pulse rounded-xl bg-surface-soft" />
                    ))}
                </div>
            )}

            {!loading && summary && (
                <p className="mt-5 rounded-xl bg-primary-soft/70 p-4 text-sm text-ink">
                    {summary}
                </p>
            )}

            {!loading && error && requested && (
                <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    {error}
                </p>
            )}

            {!loading && results.length > 0 && (
                <div className="mt-7">
                    <ProductGrid products={results} columns={3} />
                    {Object.keys(reasons).length > 0 && (
                        <ul className="mt-5 space-y-2 text-xs text-muted">
                            {Object.entries(reasons).map(([id, reason]) => (
                                <li key={id}>• {reason}</li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </section>
    );
}
