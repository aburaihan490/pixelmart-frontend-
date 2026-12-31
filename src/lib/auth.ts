import { betterAuth } from 'better-auth';
import { MongoClient, type Db } from 'mongodb';
import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { jwt } from 'better-auth/plugins';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not set');
}
const mongoUrl: string = databaseUrl;

const MONGO_OPTIONS = {
    serverSelectionTimeoutMS: 15_000,
    connectTimeoutMS: 10_000,
    socketTimeoutMS: 45_000,
    heartbeatFrequencyMS: 10_000,
    retryWrites: true,
    retryReads: true,
    maxPoolSize: 20,
    appName: 'pixelmart-client',
};

let activeClient: MongoClient | null = null;
let needsReconnect = false;

/**
 * Creates a fresh MongoClient after any connection failure or topology close,
 * so a transient Atlas/network hiccup never leaves the app permanently stuck
 * with "MongoTopologyClosedError: Topology is closed".
 */
function getClient(): MongoClient {
    if (!activeClient || needsReconnect) {
        needsReconnect = false;
        const client = new MongoClient(mongoUrl, MONGO_OPTIONS);
        client.on('topologyClosed', () => {
            if (activeClient === client) needsReconnect = true;
        });
        activeClient = client;
        void client.connect().catch((err: unknown) => {
            if (activeClient === client) {
                needsReconnect = true;
                console.error(
                    'MongoDB connection failed; retrying on next request:',
                    err instanceof Error ? err.message : err,
                );
            }
        });
    }
    return activeClient;
}

function resilientProxy<T extends object>(getTarget: () => T): T {
    return new Proxy({} as T, {
        get(_target, prop) {
            const target = getTarget();
            const value = Reflect.get(target as object, prop, target);
            return typeof value === 'function' ? value.bind(target) : value;
        },
    });
}

const mongoClient = resilientProxy<MongoClient>(getClient);
const db = resilientProxy<Db>(() => getClient().db());

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
    emailAndPassword: {
        enabled: true,
        autoSignIn: false,
        minPasswordLength: 6,
    },
    database: mongodbAdapter(db, {
        client: mongoClient,
    }),
    user: {
        modelName: 'users',
        additionalFields: {
            role: {
                type: ['buyer', 'seller'],
                required: true,
                defaultValue: 'buyer',
                input: true,
            },
            status: {
                type: 'string',
                required: false,
                defaultValue: 'active',
                input: false,
            },
            phone: {
                type: 'string',
                required: false,
                defaultValue: '',
            },
            bio: {
                type: 'string',
                required: false,
                defaultValue: '',
            },
        },
    },
    // nextCookies() must be the last plugin so auth.api.* calls inside Server
    // Actions persist Better Auth session cookies via next/headers.
    plugins: [jwt()],
    session: {
        cookieCache: {
            enabled: true,
            strategy: 'jwt',
            maxAge: 7 * 24 * 60 * 60,
        },
    },
    socialProviders:
        googleClientId && googleClientSecret
            ? {
                  google: {
                      clientId: googleClientId,
                      clientSecret: googleClientSecret,
                  },
              }
            : {},
});

export { mongoClient, db };
