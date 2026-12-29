import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHeader } from '@/components/ui/Common';

export const metadata: Metadata = { title: 'Privacy Policy' };

const sections = [
    { title: '1. Information we collect', body: 'We collect the name, email address, optional profile photo, phone number, and bio you provide when creating or updating your account, plus transaction and download records needed to deliver purchased digital products.' },
    { title: '2. How we use it', body: 'Your data is used to authenticate sessions, process and verify payments, unlock purchased files, display verified reviews, and provide role-based dashboards. We never sell your personal information.' },
    { title: '3. Payments & credentials', body: 'Payment details are handled by our gateway provider. PixelMart stores transaction identifiers and payment status only — never card numbers or gateway secrets. Authentication tokens are signed and kept in HttpOnly cookies.' },
    { title: '4. Seller & creator data', body: 'Seller application details, product listings, and earnings summaries are visible only to the creator, the platform admin, and (for public listings) marketplace visitors.' },
    { title: '5. Your choices', body: 'You may update your permitted profile fields at any time from your dashboard. Account access can be suspended by an administrator when platform rules are violated.' },
    { title: '6. Contact', body: 'For privacy questions or data requests, email hello@pixelmart.io.' },
];

export default function PrivacyPolicyPage() {
    return (
        <PublicShell>
            <div className="container-page py-12 md:py-16">
                <PageHeader eyebrow="Legal" title="Privacy Policy" description="Last updated: December 2026 — how PixelMart handles your data." />
                <div className="mt-10 max-w-3xl space-y-8">
                    {sections.map((section) => (
                        <section key={section.title}>
                            <h2 className="font-display text-xl font-bold">{section.title}</h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">{section.body}</p>
                        </section>
                    ))}
                </div>
            </div>
        </PublicShell>
    );
}
