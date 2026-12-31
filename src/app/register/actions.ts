'use server';

import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { validatePassword } from '@/lib/utils';

export type RegisterActionResult =
    | { ok: true; redirectTo: string }
    | { ok: false; error: string };

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
]);

function getErrorMessage(error: unknown): string {
    if (error && typeof error === 'object' && 'body' in error) {
        const body = (error as { body?: { message?: unknown } }).body;
        if (typeof body?.message === 'string' && body.message) {
            return body.message;
        }
    }
    if (error instanceof Error && error.message) {
        return error.message;
    }
    return 'Could not create your account. Please try again.';
}

async function uploadProfileImage(file: File): Promise<string> {
    if (file.size > MAX_IMAGE_BYTES) {
        throw new Error('Please select an image under 2MB');
    }
    if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type)) {
        throw new Error('Please select a JPG, PNG, WebP, or GIF image');
    }

    const apiKey = process.env.IMAGEDB_URL;
    if (!apiKey) {
        throw new Error('Image upload is not configured on the server');
    }

    const uploadData = new FormData();
    uploadData.append('image', file);

    const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
        { method: 'POST', body: uploadData },
    );
    const result = (await res.json()) as {
        data?: { url?: string };
        error?: { message?: string };
    };

    if (!res.ok || !result.data?.url) {
        throw new Error(result.error?.message || 'Image upload failed');
    }
    return result.data.url;
}

/**
 * All registration work (validation, image upload, Better Auth user creation)
 * lives here on the server. The client form only collects FormData and reacts
 * to the result.
 */
export async function registerAction(
    formData: FormData,
): Promise<RegisterActionResult> {
    try {
        const fullName = String(formData.get('fullName') ?? '').trim();
        const email = String(formData.get('email') ?? '')
            .trim()
            .toLowerCase();
        const password = String(formData.get('password') ?? '');
        const role =
            String(formData.get('role') ?? 'buyer') === 'seller'
                ? 'seller'
                : 'buyer';
        const redirectParam = String(formData.get('redirect') ?? '');
        const imageField = formData.get('image');

        if (fullName.length < 2) {
            return {
                ok: false,
                error: 'Please enter your full name (at least 2 characters)',
            };
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return { ok: false, error: 'Please enter a valid email address' };
        }
        const passwordError = validatePassword(password);
        if (passwordError) {
            return { ok: false, error: passwordError };
        }

        let image: string | undefined;
        if (imageField instanceof File && imageField.size > 0) {
            image = await uploadProfileImage(imageField);
        }

        // Only buyer/seller are allowed to pass through; auth.ts also enforces
        // this in the create hook so admin can never be self-assigned.
        await auth.api.signUpEmail({
            body: {
                name: fullName,
                email,
                password,
                role,
                ...(image ? { image } : {}),
            },
            headers: await headers(),
        });

        // autoSignIn is disabled, so users must log in after sign-up. Keep the
        // intended destination as a safe redirect for the login page.
        const safeRedirect =
            redirectParam.startsWith('/') && !redirectParam.startsWith('//')
                ? redirectParam
                : role === 'seller'
                  ? '/dashboard/seller'
                  : '/dashboard/buyer';
        const redirectTo = `/login?redirect=${encodeURIComponent(safeRedirect)}`;

        return { ok: true, redirectTo };
    } catch (error) {
        console.error('registerAction', error);
        return { ok: false, error: getErrorMessage(error) };
    }
}
