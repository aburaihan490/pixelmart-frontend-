import { apiRequest, unwrapList } from './api';
import type { Category, Product, Review } from './types';

export interface FeaturedCreator {
    _id: string;
    name: string;
    image?: string;
    bio?: string;
    publishedCount?: number;
    shopName?: string;
}

export interface HomeData {
    featured: Product[];
    trending: Product[];
    recentlyAdded: Product[];
    creators: FeaturedCreator[];
    reviews: Review[];
    categories: Category[];
}

const EMPTY: HomeData = {
    featured: [],
    trending: [],
    recentlyAdded: [],
    creators: [],
    reviews: [],
    categories: [],
};

/**
 * Loads real catalog data for the landing page. Prefers the dedicated /api/home
 * aggregation endpoint; falls back to composing existing public catalog endpoints
 * so the homepage still renders live data when /api/home is not deployed.
 */
export async function getHomeData(): Promise<HomeData> {
    try {
        const home = await apiRequest<Partial<HomeData>>('/home');
        return {
            featured: home.featured || [],
            trending: home.trending || [],
            recentlyAdded: home.recentlyAdded || [],
            creators: home.creators || [],
            reviews: home.reviews || [],
            categories: home.categories || [],
        };
    } catch {
        // Fall back to public catalog endpoints below.
    }

    try {
        const [featuredRes, trendingRes, recentRes, categoriesRes, reviewsRes, creatorsRes] =
            await Promise.allSettled([
                apiRequest<Product[] | { items: Product[] }>('/products?limit=6&sort=newest'),
                apiRequest<Product[] | { items: Product[] }>(
                    '/products?limit=6&sort=best_selling',
                ).catch(() =>
                    apiRequest<Product[] | { items: Product[] }>(
                        '/products?limit=6&sort=rating',
                    ),
                ),
                apiRequest<Product[] | { items: Product[] }>('/products?limit=3&sort=newest'),
                apiRequest<Category[]>('/categories'),
                apiRequest<Review[] | { items: Review[] }>('/reviews?limit=6').catch(
                    () => null,
                ),
                apiRequest<FeaturedCreator[]>('/sellers/featured').catch(() => null),
            ]);

        const featured = featuredRes.status === 'fulfilled'
            ? unwrapList(featuredRes.value).items
            : [];
        const trending = trendingRes.status === 'fulfilled'
            ? unwrapList(trendingRes.value).items
            : [];
        const recentlyAdded = recentRes.status === 'fulfilled'
            ? unwrapList(recentRes.value).items
            : [];
        const categories = categoriesRes.status === 'fulfilled'
            ? categoriesRes.value || []
            : [];
        const reviews = reviewsRes.status === 'fulfilled' && reviewsRes.value
            ? unwrapList(reviewsRes.value).items
            : [];

        let creators = creatorsRes.status === 'fulfilled' ? creatorsRes.value || [] : [];
        if (creators.length === 0) {
            const counts = new Map<string, FeaturedCreator>();
            [...featured, ...trending].forEach((product) => {
                const seller = product.seller;
                if (seller && typeof seller === 'object' && seller._id) {
                    const existing = counts.get(seller._id);
                    counts.set(seller._id, {
                        _id: seller._id,
                        name: seller.name || 'Creator',
                        image: seller.image,
                        bio: seller.bio,
                        publishedCount: (existing?.publishedCount || 0) + 1,
                    });
                }
            });
            creators = Array.from(counts.values()).slice(0, 4);
        }

        return { featured, trending, recentlyAdded, creators, reviews, categories };
    } catch {
        return EMPTY;
    }
}
