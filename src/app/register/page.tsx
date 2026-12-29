import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata: Metadata = { title: 'Register' };

export default function RegisterPage() {
    return (
        <PublicShell>
            <div className="hero-grid flex min-h-[calc(100vh-74px)] items-center justify-center px-5 py-14">
                <RegisterForm />
            </div>
        </PublicShell>
    );
}
