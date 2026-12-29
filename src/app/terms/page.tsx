import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHeader } from '@/components/ui/Common';

export const metadata: Metadata = { title: 'Terms & Conditions' };

const sections = [
    { title: '1. Using PixelMart', body: 'By registering or browsing PixelMart you agree to use the platform lawfully, respect creator intellectual property, and avoid fraudulent activity. We maintain three roles — Buyer, Seller, and Admin — with permissions enforced server-side.' },
    { title: '2. Digital products & licensing', body: 'Each listing describes its file type, file size, and permitted usage. Purchasing an asset grants you the download and license stated by its creator. Redistribution or resale of source files is prohibited unless explicitly allowed.' },
    { title: '3. Orders, payments & downloads', body: 'Prices, discounts, and final totals are calculated by the server at checkout. An order becomes payable only after gateway verification. Private download links unlock solely for buyers with a verified paid order.' },
    { title: '4. Seller listings', body: 'Sellers must submit accurate descriptions and upload their own lawful work. New listings require admin approval; rejected listings display the moderation reason. Platform commission is 10% of each verified sale, leaving 90% as seller earnings.' },
    { title: '5. Reviews & moderation', body: 'Only verified purchasers may submit one review per product. Reviews may be edited or deleted by their author, and removed by an admin with a recorded moderation reason.' },
    { title: '6. Account enforcement', body: 'Administrators may block accounts that violate these terms. Blocked users lose authenticated abilities until reinstated. Contact hello@pixelmart.io for appeals.' },
];

export default function TermsPage() {
    return (
        <PublicShell>
            <div className="container-page py-12 md:py-16">
                <PageHeader eyebrow="Legal" title="Terms & Conditions" description="Last updated: December 2026 — the ground rules for buyers and creators." />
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
