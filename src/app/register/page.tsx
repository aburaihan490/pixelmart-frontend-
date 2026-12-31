import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata: Metadata = { title: 'Register' };

export default function RegisterPage() {
    const googleEnabled = Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
    );
    return (
        <PublicShell>
            <div className="hero-grid flex min-h-[calc(100vh-74px)] items-center justify-center px-5 py-14">
                <RegisterForm googleEnabled={googleEnabled} />
            </div>
        </PublicShell>
    );
}
