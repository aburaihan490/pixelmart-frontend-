import { PackageSearch } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { EmptyState, SkeletonGrid } from '@/components/ui/Common';
import type { Product } from '@/lib/types';

export function ProductGrid({
    products,
    loading = false,
    emptyTitle = 'No products found',
    emptyDescription = 'Try adjusting your search or filters to discover more assets.',
    columns = 3,
}: {
    products: Product[];
    loading?: boolean;
    emptyTitle?: string;
    emptyDescription?: string;
    columns?: 3 | 4;
}) {
    if (loading) return <SkeletonGrid count={columns === 4 ? 8 : 6} />;
    if (products.length === 0) {
        return (
            <EmptyState
                title={emptyTitle}
                description={emptyDescription}
                icon={<PackageSearch size={24} />}
                actionHref="/explore-products"
                actionLabel="Browse All Products"
            />
        );
    }

    return (
        <div
            className={
                columns === 4
                    ? 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4'
                    : 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'
            }
        >
            {products.map((product, index) => (
                <ProductCard key={product._id} product={product} index={index} />
            ))}
        </div>
    );
}
