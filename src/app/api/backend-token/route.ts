import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getAuthoritativeUser, signBackendToken } from '@/lib/server-jwt';

export const dynamic = 'force-dynamic';

/**
 * Exchanges the active Better Auth session for a JWT that the Express API can verify.
 * Called by the client AuthProvider on mount, sign-in, and role refresh so private
 * routes survive page reloads without bouncing authenticated users to /login.
 */
export async function GET() {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session?.user) {
        return NextResponse.json(
            { authenticated: false, token: null, user: null },
            { status: 401 },
        );
    }

    const user = await getAuthoritativeUser(session.user);

    if (user.status === 'blocked') {
        return NextResponse.json(
            { authenticated: false, token: null, user, reason: 'blocked' },
            { status: 403 },
        );
    }

    return NextResponse.json({
        authenticated: true,
        token: signBackendToken(user),
        user,
    });
}
