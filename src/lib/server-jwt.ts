import { createHmac } from 'node:crypto';
import { ObjectId } from 'mongodb';
import { db } from './auth';

export type AppRole = 'buyer' | 'seller' | 'admin';
export type AppStatus = 'active' | 'blocked';

export interface BackendUser {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    role: AppRole;
    status: AppStatus;
    phone?: string;
    bio?: string;
}

const base64url = (value: string | Buffer): string =>
    Buffer.from(value)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

const getJwtSecret = (): string =>
    process.env.JWT_SECRET ||
    process.env.BETTER_AUTH_SECRET ||
    'pixelmart-dev-secret-change-me';

/**
 * Issues a JWT verifiable by the Express backend (same secret, `userId` + `role` claims).
 * Better Auth's own JWT uses the `sub` claim and a separate signing key, so this
 * server-side route handler bridges the Better Auth session to the Express API.
 */
export const signBackendToken = (user: BackendUser): string => {
    const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = base64url(
        JSON.stringify({
            userId: user.id,
            role: user.role,
            status: user.status,
            email: user.email,
            name: user.name,
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
        }),
    );
    const signature = base64url(
        createHmac('sha256', getJwtSecret())
            .update(`${header}.${payload}`)
            .digest(),
    );
    return `${header}.${payload}.${signature}`;
};

const findUserRecord = async (
    id: string,
): Promise<Record<string, unknown> | null> => {
    const idFilters: Record<string, unknown>[] = [{ _id: id }, { id }];
    if (ObjectId.isValid(id)) {
        idFilters.push({ _id: new ObjectId(id) });
    }
    const filter = { $or: idFilters };

    for (const collection of ['user', 'users']) {
        const doc = await db
            .collection(collection)
            .findOne(filter as never);
        if (doc) return doc as Record<string, unknown>;
    }
    return null;
};

/**
 * Reads the authoritative role/status from MongoDB (admins can change these),
 * falling back to the Better Auth session user when the record is still initializing.
 */
export const getAuthoritativeUser = async (sessionUser: {
    id: string;
    name?: string;
    email?: string;
    image?: string | null;
    role?: string | null;
    status?: string | null;
    phone?: string | null;
    bio?: string | null;
}): Promise<BackendUser> => {
    const record = await findUserRecord(sessionUser.id);
    const role = (record?.role ?? sessionUser.role ?? 'buyer') as AppRole;
    const status = (record?.status ?? sessionUser.status ?? 'active') as AppStatus;

    return {
        id: sessionUser.id,
        name: String(record?.name ?? sessionUser.name ?? ''),
        email: String(record?.email ?? sessionUser.email ?? ''),
        image: (record?.image ?? sessionUser.image ?? null) as string | null,
        role: ['buyer', 'seller', 'admin'].includes(role) ? role : 'buyer',
        status: status === 'blocked' ? 'blocked' : 'active',
        phone: (record?.phone ?? sessionUser.phone ?? '') as string,
        bio: (record?.bio ?? sessionUser.bio ?? '') as string,
    };
};
