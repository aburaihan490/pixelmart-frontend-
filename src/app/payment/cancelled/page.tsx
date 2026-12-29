import { PublicShell } from '@/components/layout/PublicShell';
import { PaymentResult } from '@/components/payment/PaymentResult';

export default function PaymentCancelledPage() {
    return (
        <PublicShell>
            <PaymentResult variant="cancelled" />
        </PublicShell>
    );
}
