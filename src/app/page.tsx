import { getHomeData } from '@/lib/home-data';
import { PublicShell } from '@/components/layout/PublicShell';
import { Hero } from '@/components/home/Hero';
import {
    CustomerReviews,
    FeaturedCreators,
    FeaturedProducts,
    HowItWorks,
    RecentlyAdded,
    SellerCta,
    TrendingProducts,
    WhyChooseUs,
} from '@/components/home/Sections';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
    const data = await getHomeData();

    return (
        <PublicShell>
            <Hero categories={data.categories} />
            <FeaturedProducts products={data.featured} />
            <TrendingProducts
                products={data.trending.length ? data.trending : data.featured}
            />
            <FeaturedCreators creators={data.creators} />
            <WhyChooseUs />
            <CustomerReviews reviews={data.reviews} />
            <RecentlyAdded
                products={data.recentlyAdded.length ? data.recentlyAdded : data.featured}
            />
            <HowItWorks />
            <SellerCta />
        </PublicShell>
    );
}
