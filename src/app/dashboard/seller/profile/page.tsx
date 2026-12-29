import { PageHeader } from '@/components/ui/Common';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { SellerPublicPreview } from '@/components/profile/SellerPublicPreview';

export default function SellerProfilePage() {
    return (
        <div className="space-y-8">
            <PageHeader eyebrow="Seller" title="Profile" description="Update your profile and preview how buyers see your public creator page." />
            <ProfileForm />
            <SellerPublicPreview />
        </div>
    );
}
