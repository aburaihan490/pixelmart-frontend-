import { betterAuth } from 'better-auth';
import { MongoClient } from 'mongodb';
import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { jwt } from 'better-auth/plugins';

const databaseUrl = process.env.DATABASE_URL;
const authSecret = process.env.BETTER_AUTH_SECRET;

if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not set');
}

const mongoClient = new MongoClient(databaseUrl);
const db = mongoClient.db();

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    secret: authSecret,
    emailAndPassword: {
        enabled: true,
        autoSignIn: false,
        minPasswordLength: 6,
    },
    database: mongodbAdapter(db, {
        client: mongoClient,
    }),
    user: {
        additionalFields: {
            role: {
                type: 'string',
                required: false,
                defaultValue: 'buyer',
                input: false,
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
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    // New users (email/password or Google) always start as active Buyers.
                    return {
                        data: {
                            ...user,
                            role: 'buyer',
                            status: 'active',
                        },
                    };
                },
            },
        },
    },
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
