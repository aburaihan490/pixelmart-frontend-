'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, ImagePlus, Lock, Mail, User } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth.client';
import { useAuth } from '@/components/providers/AuthProvider';
import { validatePassword } from '@/lib/utils';

function RegisterFormInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { refresh } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [image, setImage] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const redirect = searchParams.get('redirect');

    const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
        if (!apiKey) {
            toast.info('Direct image link is enabled. Paste your photo URL below.');
            return;
        }
        setUploading(true);
        try {
            const body = new FormData();
            body.append('image', file);
            const res = await fetch(
                `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
                { method: 'POST', body },
            );
            const json = (await res.json()) as {
                data?: { url?: string };
                error?: { message?: string };
            };
            if (!res.ok || !json.data?.url) {
                throw new Error(json.error?.message || 'Image upload failed');
            }
            setImage(json.data.url);
            toast.success('Profile photo uploaded');
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Image upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (name.trim().length < 2) {
            toast.error('Please enter your full name (at least 2 characters)');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            toast.error('Please enter a valid email address');
            return;
        }
        const passwordError = validatePassword(password);
        if (passwordError) {
            toast.error(passwordError);
            return;
        }
        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        setSubmitting(true);
        try {
            const { error } = await authClient.signUp.email({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
                image: image.trim() || undefined,
            });
            if (error) {
                toast.error(error.message || 'Registration failed');
                return;
            }
            await refresh();
            toast.success('Account created! Welcome to PixelMart.');
            const target =
                redirect && redirect.startsWith('/') && !redirect.startsWith('//')
                    ? redirect
                    : '/dashboard/buyer';
            router.push(target);
            router.refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Registration failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="card-surface w-full max-w-md p-7 sm:p-9">
            <span className="section-eyebrow">Join the Marketplace</span>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
                Create your account
            </h1>
            <p className="mt-2 text-sm text-muted">
                New accounts start as Buyers — browse, purchase, and review freely.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                <div>
                    <label className="field-label" htmlFor="register-name">
                        Full name
                    </label>
                    <div className="relative">
                        <User
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        />
                        <input
                            id="register-name"
                            required
                            className="field-input !pl-9"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ayesha Rahman"
                        />
                    </div>
                </div>

                <div>
                    <label className="field-label" htmlFor="register-email">
                        Email address
                    </label>
                    <div className="relative">
                        <Mail
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        />
                        <input
                            id="register-email"
                            type="email"
                            required
                            autoComplete="email"
                            className="field-input !pl-9"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                        />
                    </div>
                </div>

                <div>
                    <label className="field-label" htmlFor="register-image">
                        Profile photo {image ? '(uploaded)' : '(optional)'}
                    </label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <ImagePlus
                                size={16}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                            />
                            <input
                                id="register-image"
                                type="url"
                                className="field-input !pl-9"
                                value={image}
                                onChange={(e) => setImage(e.target.value)}
                                placeholder="Paste direct image link"
                            />
                        </div>
                        <label className="btn btn-outline btn-sm cursor-pointer !px-3">
                            {uploading ? '…' : 'Upload'}
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleImageUpload}
                                disabled={uploading}
                            />
                        </label>
                    </div>
                </div>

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
                            type={showPassword ? 'text' : 'password'}
                            required
                            autoComplete="new-password"
                            className="field-input !pl-9 !pr-10"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="At least 6 chars, A–Z and a–z"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                            aria-label="Toggle password visibility"
                        >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                    <p className="mt-1.5 text-[11px] text-muted">
                        Minimum 6 characters · one uppercase · one lowercase
                    </p>
                </div>

                <div>
                    <label className="field-label" htmlFor="register-confirm">
                        Confirm password
                    </label>
                    <input
                        id="register-confirm"
                        type="password"
                        required
                        autoComplete="new-password"
                        className="field-input"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                    />
                </div>

                <button
                    type="submit"
                    disabled={submitting || uploading}
                    className="btn btn-primary btn-block !h-11 mt-2"
                >
                    {submitting ? 'Creating account…' : 'Create Account'}{' '}
                    <ArrowRight size={16} />
                </button>
            </form>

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

export function RegisterForm() {
    return (
        <Suspense fallback={<div className="card-surface h-[640px] w-full max-w-md animate-pulse" />}>
            <RegisterFormInner />
        </Suspense>
    );
}
