import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Compass, Layers, ShieldCheck, Users } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { MotionReveal } from '@/components/ui/MotionReveal';
import { PageHeader } from '@/components/ui/Common';

export const metadata: Metadata = { title: 'About Us' };

const values = [
    {
        icon: Layers,
        title: 'Craft over clutter',
        text: 'We spotlight well-made templates, UI kits, source packages, graphics, and publications instead of floods of low-effort uploads.',
    },
    {
        icon: ShieldCheck,
        title: 'Trust by design',
        text: 'Admin-reviewed listings, verified purchase reviews, and private file delivery keep both buyers and creators protected.',
    },
    {
        icon: Users,
        title: 'Creators first',
        text: 'Independent makers keep 90% of every verified sale while PixelMart handles checkout, payments, and delivery.',
    },
    {
        icon: Compass,
        title: 'Built to discover',
        text: 'Server-side search, filters, sorting, and AI-assisted recommendations help you find the right asset quickly.',
    },
];

export default function AboutPage() {
    return (
        <PublicShell>
            <div className="container-page py-12 md:py-16">
                <PageHeader
                    eyebrow="Our Story"
                    title="A marketplace built for digital craft"
                    description="PixelMart connects independent creators with people who value polished, ready-to-use digital resources."
                />

                <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-center">
                    <MotionReveal>
                        <div className="rounded-3xl border border-line bg-white p-8">
                            <p className="font-display text-4xl font-bold text-primary">
                                Great digital tools deserve a great storefront.
                            </p>
                            <p className="mt-5 text-sm leading-relaxed text-muted">
                                Too many marketplaces bury good work under generic
                                listings. PixelMart was created as a calmer, more
                                intentional place to publish and discover downloadable
                                creative assets — with transparent pricing, verified
                                reviews, and a creator-friendly revenue split.
                            </p>
                            <p className="mt-4 text-sm leading-relaxed text-muted">
                                Whether you are shipping a product landing page,
                                designing a dashboard, or writing an e-book, we want
                                the path from discovery to download to feel effortless.
                            </p>
                        </div>
                    </MotionReveal>
                    <MotionReveal delay={0.1}>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                ['90%', 'Creator share'],
                                ['3', 'Clear user roles'],
                                ['100%', 'Verified reviews'],
                                ['Instant', 'Secure downloads'],
                            ].map(([value, label]) => (
                                <div key={label} className="card-surface p-6">
                                    <p className="font-display text-3xl font-bold text-ink-strong">
                                        {value}
                                    </p>
                                    <p className="mt-1 text-xs font-medium text-muted">
                                        {label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </MotionReveal>
                </div>

                <div className="mt-16">
                    <h2 className="section-title">What we stand for</h2>
                    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {values.map((item, index) => {
                            const Icon = item.icon;
                            return (
                                <MotionReveal key={item.title} delay={index * 0.05}>
                                    <div className="card-surface h-full p-6">
                                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                                            <Icon size={20} />
                                        </span>
                                        <h3 className="mt-5 font-display text-base font-bold">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-muted">
                                            {item.text}
                                        </p>
                                    </div>
                                </MotionReveal>
                            );
                        })}
                    </div>
                </div>

                <div className="mt-16 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink-strong px-8 py-8 text-white">
                    <div>
                        <h2 className="font-display text-2xl font-bold !text-white">
                            Ready to explore?
                        </h2>
                        <p className="mt-1 text-sm text-slate-300">
                            Find your next template, kit, or source package.
                        </p>
                    </div>
                    <Link href="/explore-products" className="btn !bg-white !text-ink-strong">
                        Explore Products <ArrowRight size={16} />
                    </Link>
                </div>
            </div>
        </PublicShell>
    );
}
