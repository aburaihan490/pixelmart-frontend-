'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Code2, FileText, Layers, Palette, Sparkles } from 'lucide-react';
import { SearchBar } from '@/components/product/SearchBar';
import type { Category } from '@/lib/types';

function AssetPreview() {
    return (
        <div className="relative mx-auto h-[360px] w-full max-w-[520px] sm:h-[400px]">
            <div className="absolute left-2 top-6 w-[62%] rounded-2xl border border-line bg-white p-3 shadow-xl asset-tilt-a">
                <div className="mb-2.5 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-400" />
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="ml-2 h-2 w-20 rounded-full bg-surface-soft" />
                </div>
                <div className="h-24 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-orange-400 p-3 text-white">
                    <p className="text-[9px] font-bold uppercase tracking-widest opacity-80">
                        Website Template
                    </p>
                    <p className="mt-1 font-display text-lg font-bold leading-tight">
                        Studio Portfolio
                    </p>
                    <div className="mt-3 flex gap-1.5">
                        <span className="h-4 w-12 rounded bg-white/25" />
                        <span className="h-4 w-8 rounded bg-white/20" />
                    </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                    <div className="h-8 rounded-lg bg-surface-soft" />
                    <div className="h-8 rounded-lg bg-surface-soft" />
                    <div className="h-8 rounded-lg bg-primary-soft" />
                </div>
            </div>

            <div className="absolute right-0 top-0 w-[48%] rounded-2xl border border-line bg-white p-3 shadow-xl asset-tilt-b">
                <div className="mb-2 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                        <Layers size={12} /> UI Kit
                    </span>
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                    <div className="h-10 rounded-lg bg-ink-strong" />
                    <div className="h-10 rounded-lg bg-accent-soft" />
                    <div className="h-10 rounded-lg bg-primary-soft" />
                    <div className="h-10 rounded-lg border border-line" />
                </div>
                <div className="mt-2 h-3 w-3/4 rounded-full bg-surface-soft" />
            </div>

            <div className="absolute bottom-0 left-6 w-[54%] rounded-2xl border border-line bg-ink-strong p-3.5 text-white shadow-xl asset-tilt-c">
                <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold text-indigo-300">
                    <Code2 size={12} /> source-code.tsx
                </div>
                <pre className="overflow-hidden text-[10px] leading-relaxed text-slate-300">
                    <code>{`export const Market = () => (
  <Grid columns={3}>
    {products.map(render)}
  </Grid>
);`}</code>
                </pre>
            </div>

            <div className="absolute bottom-8 right-2 flex h-16 w-16 rotate-6 items-center justify-center rounded-2xl bg-accent text-white shadow-lg">
                <Palette size={26} />
            </div>
            <div className="absolute -right-2 top-1/2 flex h-12 w-12 -rotate-12 items-center justify-center rounded-xl border border-line bg-white text-primary shadow-md">
                <FileText size={20} />
            </div>
        </div>
    );
}

export function Hero({ categories }: { categories: Category[] }) {
    const reduced = useReducedMotion();

    return (
        <section className="hero-grid relative overflow-hidden border-b border-line">
            <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-orange-200/35 blur-3xl" />

            <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
                <motion.div
                    initial={reduced ? undefined : { opacity: 0, y: 24 }}
                    animate={reduced ? undefined : { opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-semibold text-ink">
                        <Sparkles size={14} className="text-accent" />
                        The curated marketplace for digital makers
                    </span>

                    <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink-strong sm:text-5xl lg:text-[3.5rem]">
                        Digital assets worth{' '}
                        <span className="relative inline-block">
                            <span className="relative z-10 text-primary">building with</span>
                            <span className="absolute bottom-1 left-0 z-0 h-3 w-full -rotate-1 bg-indigo-200/80" />
                        </span>
                        .
                    </h1>

                    <p className="section-lead mt-6">
                        Discover production-ready templates, UI kits, source code,
                        illustrations, and e-books crafted by independent creators.
                        Buy once, download instantly, build faster.
                    </p>

                    <div className="mt-8 max-w-2xl">
                        <SearchBar />
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
                            <span>Popular:</span>
                            {(categories.length
                                ? categories.slice(0, 4).map((c) => c.name)
                                : ['UI Kits', 'Templates', 'Source Code', 'Graphics']
                            ).map((name) => (
                                <Link
                                    key={name}
                                    href={`/explore-products?q=${encodeURIComponent(name)}`}
                                    className="rounded-full border border-line bg-white px-2.5 py-1 font-medium transition-colors hover:border-primary hover:text-primary"
                                >
                                    {name}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="mt-9 flex flex-wrap items-center gap-3">
                        <Link href="/explore-products" className="btn btn-primary btn-lg">
                            Explore Products <ArrowRight size={17} />
                        </Link>
                        <Link href="/become-a-seller" className="btn btn-outline btn-lg">
                            Start Selling
                        </Link>
                    </div>

                    <div className="mt-10 flex flex-wrap gap-8 border-t border-line pt-6">
                        <div>
                            <p className="font-display text-xl font-bold text-ink-strong">
                                Instant
                            </p>
                            <p className="text-xs text-muted">Secure file delivery</p>
                        </div>
                        <div>
                            <p className="font-display text-xl font-bold text-ink-strong">
                                90%
                            </p>
                            <p className="text-xs text-muted">Creator earnings</p>
                        </div>
                        <div>
                            <p className="font-display text-xl font-bold text-ink-strong">
                                Verified
                            </p>
                            <p className="text-xs text-muted">Purchaser reviews</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={reduced ? undefined : { opacity: 0, scale: 0.96 }}
                    animate={reduced ? undefined : { opacity: 1, scale: 1 }}
                    transition={{ duration: 0.7, delay: 0.15 }}
                >
                    <AssetPreview />
                </motion.div>
            </div>
        </section>
    );
}
