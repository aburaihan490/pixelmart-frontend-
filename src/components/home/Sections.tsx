import Link from 'next/link';
import {
    ArrowRight,
    BadgeCheck,
    Download,
    FileCheck2,
    LockKeyhole,
    ShieldCheck,
    Store,
    UploadCloud,
    Wallet,
} from 'lucide-react';
import { MotionReveal } from '@/components/ui/MotionReveal';
import { EmptyState, SectionHeading, StarRating } from '@/components/ui/Common';
import { ProductGrid } from '@/components/product/ProductGrid';
import type { FeaturedCreator } from '@/lib/home-data';
import type { Product, Review } from '@/lib/types';
import { getPopulated, formatDate } from '@/lib/utils';
import type { Product as ProductType } from '@/lib/types';

export function FeaturedProducts({ products }: { products: Product[] }) {
    return (
        <section className="container-page py-16 md:py-20">
            <MotionReveal>
                <SectionHeading
                    eyebrow="Handpicked"
                    title="Featured Products"
                    description="Six approved standout assets selected to help you ship your next project with confidence."
                    action={
                        <Link href="/explore-products" className="btn btn-outline">
                            View All <ArrowRight size={15} />
                        </Link>
                    }
                />
            </MotionReveal>
            <div className="mt-9">
                <ProductGrid
                    products={products.slice(0, 6)}
                    emptyTitle="Featured products coming soon"
                    emptyDescription="Once creators publish approved assets, they will appear here."
                />
            </div>
        </section>
    );
}

export function TrendingProducts({ products }: { products: Product[] }) {
    return (
        <section className="border-y border-line bg-surface-soft/60 py-16 md:py-20">
            <div className="container-page">
                <MotionReveal>
                    <SectionHeading
                        eyebrow="Most Popular"
                        title="Trending Products"
                        description="Ranked by real sales across the marketplace — the assets buyers keep coming back for."
                    />
                </MotionReveal>
                <div className="mt-9">
                    <ProductGrid
                        products={products.slice(0, 6)}
                        emptyTitle="No trending assets yet"
                        emptyDescription="Popular products will show up here as sales roll in."
                    />
                </div>
            </div>
        </section>
    );
}

export function FeaturedCreators({ creators }: { creators: FeaturedCreator[] }) {
    return (
        <section className="container-page py-16 md:py-20">
            <MotionReveal>
                <SectionHeading
                    eyebrow="Community"
                    title="Featured Creators"
                    description="Independent designers and developers publishing quality digital resources on PixelMart."
                />
            </MotionReveal>
            {creators.length === 0 ? (
                <div className="mt-9">
                    <EmptyState
                        title="Creator spotlight coming soon"
                        description="Approved sellers with published products will be featured here."
                    />
                </div>
            ) : (
                <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {creators.slice(0, 4).map((creator, index) => (
                        <MotionReveal key={creator._id} delay={index * 0.06}>
                            <div className="card-surface flex h-full flex-col items-center p-6 text-center transition-shadow hover:shadow-md">
                                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-primary-soft font-display text-xl font-bold text-primary">
                                    {creator.image ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={creator.image}
                                            alt={creator.name}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        creator.name.charAt(0).toUpperCase()
                                    )}
                                </div>
                                <h3 className="mt-4 font-display text-base font-bold text-ink-strong">
                                    {creator.name}
                                </h3>
                                <p className="mt-1 text-xs text-muted">
                                    {creator.publishedCount ?? 0} published{' '}
                                    {(creator.publishedCount ?? 0) === 1
                                        ? 'product'
                                        : 'products'}
                                </p>
                                {creator.bio && (
                                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted">
                                        {creator.bio}
                                    </p>
                                )}
                            </div>
                        </MotionReveal>
                    ))}
                </div>
            )}
        </section>
    );
}

const WHY_ITEMS = [
    {
        icon: ShieldCheck,
        title: 'Secure Purchases',
        text: 'Every checkout is processed through a verified payment gateway with order-level records and protected private files.',
    },
    {
        icon: Download,
        title: 'Instant Downloads',
        text: 'Paid orders unlock private digital files immediately from your buyer dashboard — no waiting, no email attachments.',
    },
    {
        icon: Store,
        title: 'Creator-Friendly Tools',
        text: 'Publish, manage, and track your listings from a dedicated seller workspace with transparent earnings reporting.',
    },
    {
        icon: FileCheck2,
        title: 'Transparent Information',
        text: 'File type, file size, tags, previews, and verified purchaser reviews are shown up front before you buy.',
    },
];

export function WhyChooseUs() {
    return (
        <section className="border-y border-line bg-ink-strong py-16 text-white md:py-20">
            <div className="container-page">
                <MotionReveal>
                    <div className="max-w-2xl">
                        <p className="section-eyebrow !text-indigo-300">Why PixelMart</p>
                        <h2 className="section-title !text-white">
                            Built for trust, speed, and great design
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-slate-300">
                            A focused marketplace where quality matters more than noise.
                        </p>
                    </div>
                </MotionReveal>
                <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {WHY_ITEMS.map((item, index) => {
                        const Icon = item.icon;
                        return (
                            <MotionReveal key={item.title} delay={index * 0.06}>
                                <div className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-indigo-300">
                                        <Icon size={21} />
                                    </span>
                                    <h3 className="mt-5 font-display text-base font-bold !text-white">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                                        {item.text}
                                    </p>
                                </div>
                            </MotionReveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export function CustomerReviews({ reviews }: { reviews: Review[] }) {
    return (
        <section className="container-page py-16 md:py-20">
            <MotionReveal>
                <SectionHeading
                    eyebrow="Verified Buyers"
                    title="Customer Reviews"
                    description="Real feedback from verified purchasers, tied to the products they bought."
                />
            </MotionReveal>
            {reviews.length === 0 ? (
                <div className="mt-9">
                    <EmptyState
                        title="Reviews will appear here"
                        description="Verified buyers can share feedback after completing a purchase."
                    />
                </div>
            ) : (
                <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                    {reviews.slice(0, 4).map((review, index) => {
                        const product = getPopulated<ProductType>(review.product);
                        const reviewer =
                            getPopulated<{ name?: string }>(review.user) ||
                            getPopulated<{ name?: string }>(review.buyer);
                        const name =
                            review.reviewerName ||
                            reviewer?.name ||
                            'Verified Buyer';
                        return (
                            <MotionReveal key={review._id} delay={index * 0.05}>
                                <figure className="card-surface flex h-full flex-col p-6">
                                    <StarRating value={review.rating} size={15} />
                                    <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink">
                                        “{review.comment}”
                                    </blockquote>
                                    <figcaption className="mt-5 border-t border-line pt-4">
                                        <p className="flex items-center gap-1.5 text-sm font-bold text-ink-strong">
                                            {name}
                                            <BadgeCheck
                                                size={14}
                                                className="text-emerald-600"
                                            />
                                        </p>
                                        {product && (
                                            <Link
                                                href={`/products/${product._id}`}
                                                className="mt-1 block truncate text-xs text-primary hover:underline"
                                            >
                                                {product.name}
                                            </Link>
                                        )}
                                        <p className="mt-1 text-[11px] text-muted">
                                            {formatDate(review.createdAt)}
                                        </p>
                                    </figcaption>
                                </figure>
                            </MotionReveal>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export function RecentlyAdded({ products }: { products: Product[] }) {
    return (
        <section className="border-t border-line bg-surface-soft/60 py-16 md:py-20">
            <div className="container-page">
                <MotionReveal>
                    <SectionHeading
                        eyebrow="Fresh Drops"
                        title="Recently Added"
                        description="The newest approved assets to land on PixelMart."
                        action={
                            <Link
                                href="/explore-products?sort=newest"
                                className="btn btn-outline"
                            >
                                See All <ArrowRight size={15} />
                            </Link>
                        }
                    />
                </MotionReveal>
                <div className="mt-9">
                    <ProductGrid
                        products={products.slice(0, 3)}
                        emptyTitle="No new arrivals yet"
                        emptyDescription="Check back soon for fresh uploads from our creators."
                    />
                </div>
            </div>
        </section>
    );
}

const STEPS = [
    {
        icon: LockKeyhole,
        step: '01',
        title: 'Discover & Compare',
        text: 'Search by name, creator, tags, price, rating, or file type and inspect previews before deciding.',
    },
    {
        icon: Wallet,
        step: '02',
        title: 'Checkout Securely',
        text: 'Review your server-calculated order summary and pay through a verified payment gateway.',
    },
    {
        icon: Download,
        step: '03',
        title: 'Download Instantly',
        text: 'Your paid files unlock in your buyer dashboard, ready to drop straight into your workflow.',
    },
    {
        icon: UploadCloud,
        step: '04',
        title: 'Create & Earn',
        text: 'Apply as a seller, publish your own digital assets, and keep 90% of every verified sale.',
    },
];

export function HowItWorks() {
    return (
        <section className="container-page py-16 md:py-20">
            <MotionReveal>
                <SectionHeading
                    eyebrow="Simple Flow"
                    title="How PixelMart Works"
                    description="From discovery to download in four straightforward steps."
                />
            </MotionReveal>
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {STEPS.map((item, index) => {
                    const Icon = item.icon;
                    return (
                        <MotionReveal key={item.step} delay={index * 0.06}>
                            <div className="card-surface h-full p-6">
                                <div className="flex items-center justify-between">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                                        <Icon size={20} />
                                    </span>
                                    <span className="font-display text-2xl font-bold text-line">
                                        {item.step}
                                    </span>
                                </div>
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
        </section>
    );
}

export function SellerCta() {
    return (
        <section className="container-page pb-20">
            <MotionReveal>
                <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-12 text-white md:px-14 md:py-16">
                    <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
                    <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-orange-300/20 blur-2xl" />
                    <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
                        <div className="max-w-xl">
                            <p className="text-xs font-bold uppercase tracking-widest text-indigo-100">
                                For Independent Creators
                            </p>
                            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight !text-white md:text-4xl">
                                Turn your craft into a storefront
                            </h2>
                            <p className="mt-3 text-sm leading-relaxed text-indigo-100">
                                Submit your seller application, list approved digital
                                products, and keep 90% of every sale — we handle
                                payments and secure delivery.
                            </p>
                        </div>
                        <Link
                            href="/become-a-seller"
                            className="btn !bg-white !text-ink-strong hover:!bg-indigo-50"
                        >
                            Become a Seller <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </MotionReveal>
        </section>
    );
}
