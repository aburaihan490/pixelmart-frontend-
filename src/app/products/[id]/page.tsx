import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { ProductDetailView } from '@/components/product/ProductDetailView';
import { EmptyState } from '@/components/ui/Common';
import { catalogApi } from '@/lib/api';
import type { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ id: string }>;
}): Promise<Metadata> {
    const { id } = await params;
    try {
        const product = await catalogApi.getProduct(id);
        return { title: product.name, description: product.shortDescription };
    } catch {
        return { title: 'Product Details' };
    }
}

export default async function ProductDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    let product: Product | null = null;
    try {
        product = await catalogApi.getProduct(id);
    } catch {
        product = null;
    }

    return (
        <PublicShell>
            {product ? (
                <ProductDetailView product={product} />
            ) : (
                <div className="container-page py-20">
                    <EmptyState
                        title="Product unavailable"
                        description="This product may be pending approval, removed, or the API is temporarily unreachable."
                        actionHref="/explore-products"
                        actionLabel="Browse Products"
                    />
                </div>
            )}
        </PublicShell>
    );
}
