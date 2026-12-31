'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { Suspense, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth.client';
import { useAuth } from '@/components/providers/AuthProvider';
import { dashboardPathFor } from '@/lib/utils';

function LoginFormInner({ googleEnabled }: { googleEnabled: boolean }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { refresh } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const safeRedirect = () => {
        const redirect = searchParams.get('redirect');
        return redirect &&
            redirect.startsWith('/') &&
            !redirect.startsWith('//')
            ? redirect
            : null;
    };

    const finishLogin = async (name: string) => {
        await refresh();
        const target = safeRedirect();
        let role = 'buyer';
        try {
            const res = await fetch('/api/backend-token', {
                credentials: 'include',
                cache: 'no-store',
            });
            if (res.ok) {
                const payload = (await res.json()) as {
                    user?: { role?: string };
                };
                role = payload.user?.role || 'buyer';
            }
        } catch {
            // Fall through to buyer dashboard.
        }
        toast.success(`Welcome back, ${name}!`);
        router.push(target || dashboardPathFor(role));
    };

    const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!email.trim() || !password) {
            toast.error('Please enter your email and password');
            return;
        }
        setSubmitting(true);
        try {
            const { data, error } = await authClient.signIn.email({
                email: email.trim().toLowerCase(),
                password,
            });
            if (error) {
                if (error.status === 401) {
                    toast.error('Invalid email or password');
                } else if (error.status === 403) {
                    toast.error(
                        error.message || 'Your account is not allowed to sign in',
                    );
                } else if (error.status && error.status >= 500) {
                    toast.error(
                        'Server is temporarily unavailable. Please try again shortly.',
                    );
                } else {
                    toast.error(error.message || 'Login failed. Please try again.');
                }
                return;
            }
            await finishLogin(data?.user?.name || 'there');
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Login failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleGoogle = async () => {
        setSubmitting(true);
        try {
            await authClient.signIn.social({
                provider: 'google',
                callbackURL: safeRedirect() || '/dashboard/buyer',
            });
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : 'Google sign-in failed',
            );
            setSubmitting(false);
        }
    };

    return (
        <div className="card-surface w-full max-w-md p-7 sm:p-9">
            <span className="section-eyebrow">Welcome Back</span>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
                Log in to PixelMart
            </h1>
            <p className="mt-2 text-sm text-muted">
                Access your purchases, downloads, and creator workspace.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div>
                    <label className="field-label" htmlFor="login-email">
                        Email address
                    </label>
                    <div className="relative">
                        <Mail
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        />
                        <input
                            id="login-email"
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
                    <label className="field-label" htmlFor="login-password">
                        Password
                    </label>
                    <div className="relative">
                        <Lock
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        />
                        <input
                            id="login-password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            autoComplete="current-password"
                            className="field-input !pl-9 !pr-10"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                            aria-label={
                                showPassword ? 'Hide password' : 'Show password'
                            }
                        >
                            {showPassword ? (
                                <EyeOff size={16} />
                            ) : (
                                <Eye size={16} />
                            )}
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary btn-block !h-11"
                >
                    {submitting ? 'Signing in…' : 'Log In'}{' '}
                    <ArrowRight size={16} />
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
                        disabled={submitting}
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
                New to PixelMart?{' '}
                <Link
                    href={`/register${searchParams.get('redirect') ? `?redirect=${encodeURIComponent(searchParams.get('redirect')!)}` : ''}`}
                    className="font-semibold text-primary hover:underline"
                >
                    Create an account
                </Link>
            </p>
        </div>
    );
}

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
    return (
        <Suspense
            fallback={
                <div className="card-surface h-130 w-full max-w-md animate-pulse" />
            }
        >
            <LoginFormInner googleEnabled={googleEnabled} />
        </Suspense>
    );
}
