import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { ExploreCatalog } from '@/components/product/ExploreCatalog';
import { SkeletonGrid } from '@/components/ui/Common';

export const metadata: Metadata = {
    title: 'Explore Products',
    description: 'Search, filter, and sort approved digital assets on PixelMart.',
};

export default function ExploreProductsPage() {
    return (
        <PublicShell>
            <Suspense
                fallback={
                    <div className="container-page py-14">
                        <SkeletonGrid count={6} />
                    </div>
                }
            >
                <ExploreCatalog />
            </Suspense>
        </PublicShell>
    );
}
