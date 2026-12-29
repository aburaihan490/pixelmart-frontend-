import { PageHeader } from '@/components/ui/Common';
import { ProfileForm } from '@/components/profile/ProfileForm';

export default function BuyerProfilePage() {
    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Buyer" title="Profile" description="Manage your permitted profile fields." />
            <ProfileForm />
        </div>
    );
}
