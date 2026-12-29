import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PublicShell } from '@/components/layout/PublicShell';
import { PaymentResult } from '@/components/payment/PaymentResult';

function SuccessInner() {
    const params = useSearchParams();
    return (
        <PaymentResult
            variant="success"
            tranId={params.get('tranId') || params.get('tran_id') || undefined}
        />
    );
}

export default function PaymentSuccessPage() {
    return (
        <PublicShell>
            <Suspense fallback={<div className="container-page py-20" />}>
                <SuccessInner />
            </Suspense>
        </PublicShell>
    );
}
