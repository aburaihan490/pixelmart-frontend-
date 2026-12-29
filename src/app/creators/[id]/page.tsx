import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { EmptyState, PageHeader } from '@/components/ui/Common';
import { ProductGrid } from '@/components/product/ProductGrid';
import { catalogApi, unwrapList } from '@/lib/api';
import type { Product, SellerInfo } from '@/lib/types';
import { getPopulated } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Creator Profile' };

export default async function CreatorProfilePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    let products: Product[] = [];
    let seller: Partial<SellerInfo> | null = null;

    try {
        const result = await catalogApi.getProducts({ seller: id, limit: 50 });
        products = unwrapList(result).items;
        if (products.length > 0) {
            const populated = getPopulated<SellerInfo>(products[0].seller);
            if (populated) seller = populated;
        }
    } catch {
        products = [];
    }

    return (
        <PublicShell>
            <div className="container-page py-12">
                <PageHeader
                    eyebrow="Public Creator Profile"
                    title={seller?.name || 'PixelMart Creator'}
                    description={
                        seller?.bio ||
                        'Independent creator publishing digital assets on PixelMart.'
                    }
                />
                <div className="mt-10">
                    <div className="mb-6 flex items-center gap-4">
                        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-primary-soft font-display text-2xl font-bold text-primary">
                            {seller?.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={seller.image}
                                    alt={seller.name || 'Creator'}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                (seller?.name || 'P').charAt(0).toUpperCase()
                            )}
                        </div>
                        <div>
                            <p className="font-display text-lg font-bold">
                                {seller?.shopName || seller?.name || 'PixelMart Creator'}
                            </p>
                            <p className="text-xs text-muted">
                                {products.length} approved{' '}
                                {products.length === 1 ? 'product' : 'products'}
                            </p>
                        </div>
                    </div>

                    {products.length === 0 ? (
                        <EmptyState
                            title="No published products yet"
                            description="This creator has not published any approved assets yet."
                            actionHref="/explore-products"
                            actionLabel="Explore Products"
                        />
                    ) : (
                        <ProductGrid products={products} />
                    )}
                </div>
            </div>
        </PublicShell>
    );
}
