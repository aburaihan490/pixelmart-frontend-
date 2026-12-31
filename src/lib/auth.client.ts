import { createAuthClient } from 'better-auth/react';
import { jwtClient } from 'better-auth/client/plugins';
import { inferAdditionalFields } from 'better-auth/client/plugins';
import { auth } from './auth';

/**
 * Same-origin Better Auth client: the Next.js route handler at /api/auth/[...all]
 * proxies all session and JWT operations and keeps credentials in HttpOnly cookies.
 */
export const authClient = createAuthClient({
    baseURL: process.env.BETTER_AUTH_URL,
    plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;
