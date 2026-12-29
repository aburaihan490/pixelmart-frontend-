'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PaymentResult } from './PaymentResult';

function SuccessInner() {
    const params = useSearchParams();
    return (
        <PaymentResult
            variant="success"
            tranId={params.get('tranId') || params.get('tran_id') || undefined}
        />
    );
}

export function PaymentSuccessClient() {
    return (
        <Suspense fallback={<div className="container-page py-20" />}>
            <SuccessInner />
        </Suspense>
    );
}
