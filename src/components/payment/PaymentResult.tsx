'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, PauseCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { paymentApi } from '@/lib/api';
import { PageHeader } from '@/components/ui/Common';

type Variant = 'success' | 'failed' | 'cancelled';

const COPY: Record<
    Variant,
    { title: string; description: string; icon: typeof CheckCircle2 }
> = {
    success: {
        title: 'Payment successful',
        description:
            'Your order is verified and your digital files are ready in your buyer dashboard.',
        icon: CheckCircle2,
    },
    failed: {
        title: 'Payment failed',
        description:
            'Your payment could not be verified. No files have been unlocked — you can retry from your cart.',
        icon: XCircle,
    },
    cancelled: {
        title: 'Payment cancelled',
        description:
            'You cancelled the checkout before completing payment. Your cart is safe if you wish to try again.',
        icon: PauseCircle,
    },
};

export function PaymentResult({
    variant,
    tranId,
}: {
    variant: Variant;
    tranId?: string;
}) {
    const [verifying, setVerifying] = useState(variant === 'success' && Boolean(tranId));
    const [verified, setVerified] = useState(false);
    const content = COPY[variant];
    const Icon = content.icon;

    useEffect(() => {
        if (variant !== 'success' || !tranId) return;
        let active = true;
        void Promise.resolve().then(async () => {
        setVerifying(true);
        paymentApi
            .validate(tranId)
            .then((result) => {
                if (!active) return;
                const status = String(result.status || result.paymentStatus || '').toLowerCase();
                setVerified(status === 'paid' || status === 'valid');
            })
            .catch(() => {
                if (active) toast.error('Could not validate this transaction right now');
            })
            .finally(() => {
                if (active) setVerifying(false);
            });
        });
        return () => {
            active = false;
        };
    }, [variant, tranId]);

    return (
        <div className="container-page py-14">
            <PageHeader eyebrow="Payment Status" title={content.title} />
            <div className="card-surface mx-auto mt-10 max-w-2xl p-10 text-center">
                <div
                    className={`mx-auto flex h-20 w-20 items-center justify-center rounded-3xl ${
                        variant === 'success'
                            ? 'bg-emerald-50 text-emerald-600'
                            : variant === 'failed'
                              ? 'bg-rose-50 text-rose-600'
                              : 'bg-amber-50 text-amber-600'
                    }`}
                >
                    {verifying ? (
                        <Loader2 size={34} className="animate-spin" />
                    ) : (
                        <Icon size={34} />
                    )}
                </div>
                <h2 className="mt-6 font-display text-2xl font-bold">
                    {verifying ? 'Verifying your transaction…' : verified ? 'Verified & unlocked' : content.title}
                </h2>
                <p className="section-lead mx-auto mt-3 text-center">
                    {content.description}
                </p>
                {tranId && (
                    <p className="mt-4 text-xs text-muted">
                        Transaction ID:{' '}
                        <span className="font-mono font-semibold text-ink">
                            {tranId}
                        </span>
                    </p>
                )}
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link href="/dashboard/buyer/purchases" className="btn btn-primary">
                        My Purchases
                    </Link>
                    <Link href="/explore-products" className="btn btn-outline">
                        Explore Products
                    </Link>
                    {variant !== 'success' && (
                        <Link href="/checkout" className="btn btn-ghost">
                            Back to Checkout
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
