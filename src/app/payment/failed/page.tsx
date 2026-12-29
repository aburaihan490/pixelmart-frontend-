import { PublicShell } from '@/components/layout/PublicShell';
import { PaymentResult } from '@/components/payment/PaymentResult';

export default function PaymentFailedPage() {
    return (
        <PublicShell>
            <PaymentResult variant="failed" />
        </PublicShell>
    );
}
