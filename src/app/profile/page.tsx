import { AuthGuard } from '@/components/auth/AuthGuard';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHeader } from '@/components/ui/Common';
import { ProfileForm } from '@/components/profile/ProfileForm';

export default function ProfilePage() {
    return (
        <PublicShell>
            <AuthGuard>
                <div className="container-page py-12 md:py-16">
                    <PageHeader
                        eyebrow="Account"
                        title="My Profile"
                        description="Update your personal details. Role and account status are managed by administrators."
                    />
                    <div className="mt-10">
                        <ProfileForm />
                    </div>
                </div>
            </AuthGuard>
        </PublicShell>
    );
}
