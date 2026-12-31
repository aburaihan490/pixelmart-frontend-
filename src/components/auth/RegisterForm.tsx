'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    Suspense,
    useRef,
    useState,
    type ChangeEvent,
} from 'react';
import {
    ArrowRight,
    ImagePlus,
    Lock,
    Mail,
    ShoppingBag,
    Store,
    Trash2,
    User,
} from 'lucide-react';
import { toast } from 'sonner';
import { registerAction } from '@/app/register/actions';
import { authClient } from '@/lib/auth.client';

type Role = 'buyer' | 'seller';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

function RegisterFormInner({ googleEnabled }: { googleEnabled: boolean }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const imageRef = useRef<HTMLInputElement>(null);

    const [role, setRole] = useState<Role>('buyer');
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [imageName, setImageName] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const redirect = searchParams.get('redirect');

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_IMAGE_BYTES) {
            toast.error('Please select an image under 2MB');
            event.target.value = '';
            return;
        }

        if (previewImage) URL.revokeObjectURL(previewImage);
        setPreviewImage(URL.createObjectURL(file));
        setImageName(file.name);
    };

    const handleRemoveImage = () => {
        if (previewImage) URL.revokeObjectURL(previewImage);
        setPreviewImage(null);
        setImageName('');
        if (imageRef.current) imageRef.current.value = '';
    };

    const handleGoogle = async () => {
        setLoading(true);
        try {
            const safeRedirect =
                redirect &&
                redirect.startsWith('/') &&
                !redirect.startsWith('//')
                    ? redirect
                    : '/dashboard/buyer';
            await authClient.signIn.social({
                provider: 'google',
                callbackURL: safeRedirect,
            });
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Google sign-in failed',
            );
            setLoading(false);
        }
    };

    // All validation, image upload and account creation live in registerAction.
    const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);

        try {
            const formData = new FormData(event.currentTarget);
            if (redirect) formData.set('redirect', redirect);

            const result = await registerAction(formData);
            if (!result.ok) {
                toast.error(result.error);
                return;
            }

            toast.success('Account created! Please log in to continue.');
            router.push(result.redirectTo);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Something went wrong!',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card-surface w-full max-w-md p-7 sm:p-9">
            <span className="section-eyebrow">Join the Marketplace</span>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
                Create your account
            </h1>
            <p className="mt-2 text-sm text-muted">
                Browse, purchase, and review digital assets from independent
                creators.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                {/* Profile Image Input */}
                <div>
                    <label className="field-label">Profile Picture</label>
                    <div className="flex items-center gap-3 rounded-xl border border-line bg-white p-3">
                        {/* Image Preview */}
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-line bg-surface-soft">
                            {previewImage ? (
                                <Image
                                    width={48}
                                    height={48}
                                    src={previewImage}
                                    alt="Profile preview"
                                    unoptimized
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted">
                                    <User size={20} />
                                </div>
                            )}
                        </div>

                        {/* Change Image Button */}
                        <label
                            htmlFor="image"
                            className="btn btn-outline btn-sm shrink-0 cursor-pointer"
                        >
                            <ImagePlus size={15} />
                            Change Image
                        </label>

                        {/* File Name */}
                        <span className="min-w-0 flex-1 truncate text-sm text-muted">
                            {imageName || 'Optional · max 2MB'}
                        </span>

                        {/* Remove Image */}
                        {previewImage && (
                            <button
                                type="button"
                                onClick={handleRemoveImage}
                                className="shrink-0 p-1.5 text-muted transition hover:text-rose-600"
                                title="Remove image"
                                aria-label="Remove image"
                            >
                                <Trash2 size={18} />
                            </button>
                        )}

                        {/* Hidden File Input */}
                        <input
                            ref={imageRef}
                            id="image"
                            name="image"
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                        />
                    </div>
                </div>

                {/* Full Name Input */}
                <div>
                    <label className="field-label" htmlFor="register-name">
                        Full Name
                    </label>
                    <div className="relative">
                        <User
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        />
                        <input
                            id="register-name"
                            name="fullName"
                            type="text"
                            required
                            minLength={2}
                            autoComplete="name"
                            placeholder="Ayesha Rahman"
                            className="field-input !pl-9"
                        />
                    </div>
                </div>

                {/* Email Input */}
                <div>
                    <label className="field-label" htmlFor="register-email">
                        Email Address
                    </label>
                    <div className="relative">
                        <Mail
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        />
                        <input
                            id="register-email"
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            placeholder="you@example.com"
                            className="field-input !pl-9"
                        />
                    </div>
                </div>

                {/* Password Input */}
                <div>
                    <label className="field-label" htmlFor="register-password">
                        Password
                    </label>
                    <div className="relative">
                        <Lock
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        />
                        <input
                            id="register-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            placeholder="Minimum 6 characters"
                            className="field-input !pl-9 !pr-12"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted hover:text-ink"
                            aria-label={
                                showPassword ? 'Hide password' : 'Show password'
                            }
                        >
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                    <p className="mt-1.5 text-[11px] text-muted">
                        Minimum 6 characters · one uppercase · one lowercase
                    </p>
                </div>

                {/* Account Intent Selection */}
                <div>
                    <label className="field-label">Select Your Role</label>
                    {/* Sent with FormData so the Server Action can pick the landing page */}
                    <input type="hidden" name="role" value={role} />

                    <div className="grid grid-cols-2 gap-3">
                        {(
                            [
                                {
                                    value: 'buyer',
                                    label: 'Buyer',
                                    hint: 'Browse & buy assets',
                                    Icon: ShoppingBag,
                                },
                                {
                                    value: 'seller',
                                    label: 'Seller',
                                    hint: 'Sell your assets',
                                    Icon: Store,
                                },
                            ] as const
                        ).map(({ value, label, hint, Icon }) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => setRole(value)}
                                aria-pressed={role === value}
                                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                                    role === value
                                        ? 'border-primary bg-primary-soft ring-1 ring-primary'
                                        : 'border-line bg-white hover:bg-surface-soft'
                                }`}
                            >
                                <Icon
                                    size={18}
                                    className={
                                        role === value
                                            ? 'text-primary'
                                            : 'text-muted'
                                    }
                                />
                                <span>
                                    <span className="block text-sm font-semibold text-ink-strong">
                                        {label}
                                    </span>
                                    <span className="block text-[11px] text-muted">
                                        {hint}
                                    </span>
                                </span>
                            </button>
                        ))}
                    </div>
                    <p className="mt-2 text-[11px] text-muted">
                        Sellers get the creator dashboard right away; new product
                        listings still go through admin review.
                    </p>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary btn-block !h-11"
                >
                    {loading ? 'Creating account…' : 'Sign Up'}
                    {!loading && <ArrowRight size={16} />}
                </button>
            </form>

            {googleEnabled && (
                <>
                    <div className="my-6 flex items-center gap-3 text-xs text-muted">
                        <span className="h-px flex-1 bg-line" />
                        or continue with
                        <span className="h-px flex-1 bg-line" />
                    </div>
                    <button
                        type="button"
                        onClick={handleGoogle}
                        disabled={loading}
                        className="btn btn-outline btn-block !h-11"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            className="h-4 w-4"
                            aria-hidden="true"
                        >
                            <path
                                fill="#4285F4"
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                                fill="#34A853"
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                                fill="#FBBC05"
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                            />
                            <path
                                fill="#EA4335"
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                        </svg>
                        Continue with Google
                    </button>
                </>
            )}

            <p className="mt-7 text-center text-sm text-muted">
                Already have an account?{' '}
                <Link
                    href={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
                    className="font-semibold text-primary hover:underline"
                >
                    Log in
                </Link>
            </p>
        </div>
    );
}

export function RegisterForm({ googleEnabled }: { googleEnabled: boolean }) {
    return (
        <Suspense
            fallback={
                <div className="card-surface h-160 w-full max-w-md animate-pulse" />
            }
        >
            <RegisterFormInner googleEnabled={googleEnabled} />
        </Suspense>
    );
}
