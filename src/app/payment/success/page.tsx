import { PublicShell } from '@/components/layout/PublicShell';
import { PaymentSuccessClient } from '@/components/payment/PaymentSuccessClient';

export default function PaymentSuccessPage() {
    return (
        <PublicShell>
            <PaymentSuccessClient />
        </PublicShell>
    );
}
