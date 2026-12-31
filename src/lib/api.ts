import { API_BASE_URL } from './constants';
import { authClient } from './auth.client';
import type {
    ApiEnvelope,
    Cart,
    Category,
    CreateProductPayload,
    Order,
    Paginated,
    Payment,
    Product,
    ProductQuery,
    Review,
    SellerApplication,
} from './types';

const TOKEN_KEY = 'pixelmart.backend.token';

let cachedToken: string | null = null;
let pendingTokenFetch: Promise<string | null> | null = null;

export class ApiClientError extends Error {
    status: number;
    constructor(message: string, status = 0) {
        super(message);
        this.name = 'ApiClientError';
        this.status = status;
    }
}

export function setBackendToken(token: string | null): void {
    cachedToken = token;
    if (typeof window !== 'undefined') {
        if (token) window.localStorage.setItem(TOKEN_KEY, token);
        else window.localStorage.removeItem(TOKEN_KEY);
    }
}

export function getCachedToken(): string | null {
    if (cachedToken) return cachedToken;
    if (typeof window !== 'undefined') {
        cachedToken = window.localStorage.getItem(TOKEN_KEY);
    }
    return cachedToken;
}

/** Exchanges the active Better Auth cookie session for an Express-verifiable JWT. */
export async function refreshBackendToken(): Promise<string | null> {
    if (typeof window === 'undefined') return null;
    if (pendingTokenFetch) return pendingTokenFetch;

    pendingTokenFetch = (async () => {
        try {
            const res = await fetch('/api/backend-token', {
                credentials: 'include',
                cache: 'no-store',
            });
            if (!res.ok) {
                setBackendToken(null);
                return null;
            }
            const payload = (await res.json()) as {
                token?: string | null;
            };
            setBackendToken(payload.token ?? null);
            return payload.token ?? null;
        } catch {
            return null;
        } finally {
            pendingTokenFetch = null;
        }
    })();

    return pendingTokenFetch;
}

export async function getBackendToken(): Promise<string | null> {
    const existing = getCachedToken();
    if (existing) return existing;
    return refreshBackendToken();
}

function toQuery(params?: Record<string, unknown>): string {
    if (!params) return '';
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') return;
        search.set(key, String(value));
    });
    const query = search.toString();
    return query ? `?${query}` : '';
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
    body?: unknown;
    auth?: boolean;
    retry?: boolean;
}

export async function apiRequest<T>(
    path: string,
    options: RequestOptions = {},
): Promise<T> {
    const { auth = false, retry = true, body, headers, ...rest } = options;
    // Express `authenticate` verifies the Better Auth JWT via JWKS
    // (`sub`, `role`, `status`), not the HS256 token from /api/backend-token.
    const token = auth ? await getBetterAuthToken() : null;

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...rest,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(headers || {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: rest.cache ?? 'no-store',
    });

    if (response.status === 401 && auth && retry) {
        const newToken = await getBetterAuthToken();
        if (newToken) {
            return apiRequest<T>(path, { ...options, retry: false });
        }
    }

    let payload: ApiEnvelope<T> | null = null;
    try {
        payload = (await response.json()) as ApiEnvelope<T>;
    } catch {
        throw new ApiClientError(
            response.ok
                ? 'Unexpected response from the server'
                : `Request failed (${response.status})`,
            response.status,
        );
    }

    if (!response.ok || payload.success === false) {
        throw new ApiClientError(
            payload.message || `Request failed (${response.status})`,
            response.status,
        );
    }

    return payload.data as T;
}

/**
 * Gets the Better Auth JWT plugin token (EdDSA, `sub` + `role` claims).
 * The Express API verifies it against `${BETTER_AUTH_URL}/api/auth/jwks`.
 */
export async function getBetterAuthToken(): Promise<string | null> {
    const { data, error } = await authClient.token();
    if (error || !data?.token) return null;
    return data.token;
}

/** Uploads a private product asset and returns the storage key to save with the product. */
export async function uploadProductFile(
    file: File,
): Promise<{ fileKey: string; fileSize: number; fileType: string }> {
    const token = await getBetterAuthToken();
    const response = await fetch(
        `${API_BASE_URL}/products/upload?fileName=${encodeURIComponent(file.name)}`,
        {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': file.type || 'application/octet-stream',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: file,
            cache: 'no-store',
        },
    );

    const payload = (await response.json().catch(() => null)) as ApiEnvelope<{
        fileKey: string;
        fileSize: number;
        fileType: string;
    }> | null;

    if (!response.ok || payload?.success === false || !payload?.data?.fileKey) {
        throw new ApiClientError(
            payload?.message || `File upload failed (${response.status})`,
            response.status,
        );
    }

    return payload.data;
}

export function unwrapList<T>(
    data: T[] | { items: T[]; meta?: Paginated<T>['meta'] } | undefined | null,
): { items: T[]; meta: Paginated<T>['meta'] } {
    if (Array.isArray(data)) {
        return {
            items: data,
            meta: {
                page: 1,
                limit: data.length,
                total: data.length,
                totalPages: 1,
            },
        };
    }
    if (data && 'items' in data) {
        return {
            items: data.items || [],
            meta: data.meta || {
                page: 1,
                limit: 20,
                total: data.items?.length || 0,
                totalPages: 1,
            },
        };
    }
    return {
        items: [],
        meta: { page: 1, limit: 20, total: 0, totalPages: 1 },
    };
}

/* ----------------------------- Catalog & Home ----------------------------- */

export const catalogApi = {
    getProducts: (query: ProductQuery = {}) =>
        apiRequest<Product[] | Paginated<Product>>(
            `/products${toQuery(query as Record<string, unknown>)}`,
        ),
    getProduct: (id: string) => apiRequest<Product>(`/products/${id}`),
    getCategories: () => apiRequest<Category[]>('/categories'),
    getHome: () =>
        apiRequest<{
            featured?: Product[];
            trending?: Product[];
            recentlyAdded?: Product[];
            creators?: Array<{
                _id: string;
                name: string;
                image?: string;
                publishedCount?: number;
                bio?: string;
            }>;
            reviews?: Review[];
            categories?: Category[];
        }>('/home'),
    getFeaturedCreators: () =>
        apiRequest<
            Array<{
                _id: string;
                name: string;
                image?: string;
                publishedCount?: number;
                bio?: string;
            }>
        >('/sellers/featured'),
    getPublicReviews: (limit = 6) =>
        apiRequest<Review[] | Paginated<Review>>(
            `/reviews${toQuery({ limit })}`,
        ),
    getRecommendations: (query: string) =>
        apiRequest<{
            recommendations?: Array<{
                productId?: string;
                product?: Product;
                reason?: string;
                matchScore?: number;
            }>;
            items?: Product[];
            summary?: string;
        }>('/ai/recommendations', {
            method: 'POST',
            body: { query },
            auth: true,
        }),
};

/* ------------------------------- Auth/User -------------------------------- */

export const userApi = {
    getMe: () =>
        apiRequest<{ _id?: string; id?: string } & Record<string, unknown>>(
            '/users/me',
            { auth: true },
        ),
    updateMe: (body: {
        name?: string;
        phone?: string;
        bio?: string;
        image?: string;
    }) =>
        apiRequest<Record<string, unknown>>('/users/me', {
            method: 'PATCH',
            body,
            auth: true,
        }),
};

/* --------------------------------- Cart ----------------------------------- */

export const cartApi = {
    get: () => apiRequest<Cart>('/cart', { auth: true }),
    modify: (body: {
        product: string;
        quantity?: number;
        action: 'add' | 'update' | 'remove';
    }) => apiRequest<Cart>('/cart', { method: 'POST', body, auth: true }),
    remove: (productId: string) =>
        apiRequest<Cart>(`/cart/${productId}`, {
            method: 'DELETE',
            auth: true,
        }).catch(() =>
            cartApi.modify({ product: productId, action: 'remove' }),
        ),
};

/* ------------------------------ Orders & Pay ------------------------------ */

export const orderApi = {
    create: () => apiRequest<Order>('/orders', { method: 'POST', auth: true }),
    myOrders: (query: Record<string, unknown> = {}) =>
        apiRequest<Order[] | Paginated<Order>>(
            `/orders/my-orders${toQuery(query)}`,
            { auth: true },
        ),
    allOrders: (query: Record<string, unknown> = {}) =>
        apiRequest<Order[] | Paginated<Order>>(
            `/admin/orders${toQuery(query)}`,
            {
                auth: true,
            },
        ),
    orderById: (id: string) =>
        apiRequest<Order>(`/orders/${id}`, { auth: true }),
};

export const paymentApi = {
    initiate: (orderId: string) =>
        apiRequest<{
            gatewayUrl?: string;
            redirectUrl?: string;
            tranId?: string;
        }>('/payments/initiate', {
            method: 'POST',
            body: { orderId },
            auth: true,
        }),
    validate: (tranId: string) =>
        apiRequest<{
            status?: string;
            paymentStatus?: string;
            order?: Order;
            tranId?: string;
        }>(`/payments/validate/${tranId}${toQuery({ val_id: '' })}`, {
            auth: true,
        }).catch(() =>
            apiRequest<{
                status?: string;
                paymentStatus?: string;
                order?: Order;
                tranId?: string;
            }>(`/payments/validate/${tranId}`, { auth: true }),
        ),
    allPayments: (query: Record<string, unknown> = {}) =>
        apiRequest<Payment[] | Paginated<Payment>>(
            `/admin/payments${toQuery(query)}`,
            { auth: true },
        ),
};

/* -------------------------------- Reviews --------------------------------- */

export const reviewApi = {
    create: (body: { product: string; rating: number; comment: string }) =>
        apiRequest<Review>('/reviews', { method: 'POST', body, auth: true }),
    update: (id: string, body: { rating?: number; comment?: string }) =>
        apiRequest<Review>(`/reviews/${id}`, {
            method: 'PATCH',
            body,
            auth: true,
        }),
    remove: (id: string) =>
        apiRequest<void>(`/reviews/${id}`, { method: 'DELETE', auth: true }),
    myReviews: () =>
        apiRequest<Review[] | Paginated<Review>>('/reviews/my', { auth: true }),
    productReviews: (productId: string) =>
        apiRequest<Review[] | Paginated<Review>>(
            `/reviews${toQuery({ product: productId, limit: 50 })}`,
            { auth: true },
        ).catch(() =>
            apiRequest<Review[] | Paginated<Review>>(
                `/products/${productId}/reviews`,
                { auth: true },
            ),
        ),
    all: () =>
        apiRequest<Review[] | Paginated<Review>>('/admin/reviews', {
            auth: true,
        }),
    moderateDelete: (id: string, reason: string) =>
        apiRequest<void>(`/admin/reviews/${id}`, {
            method: 'DELETE',
            body: { reason },
            auth: true,
        }).catch(() =>
            apiRequest<void>(`/reviews/${id}`, {
                method: 'DELETE',
                body: { reason },
                auth: true,
            }),
        ),
};

/* --------------------------- Seller & Admin -------------------------------- */

export const sellerApi = {
    apply: (body: {
        shopName: string;
        description: string;
        phone: string;
        address: string;
        documents?: string[];
    }) =>
        apiRequest<SellerApplication>('/sellers/apply', {
            method: 'POST',
            body,
            auth: true,
        }),
    application: () =>
        apiRequest<SellerApplication | null>('/sellers/application', {
            auth: true,
        }),
    applications: () =>
        apiRequest<SellerApplication[] | Paginated<SellerApplication>>(
            '/admin/sellers',
            {
                auth: true,
            },
        ),
    approveApplication: (id: string) =>
        apiRequest<SellerApplication>(`/admin/sellers/${id}/approve`, {
            method: 'PATCH',
            auth: true,
        }),
    rejectApplication: (id: string, reason: string) =>
        apiRequest<SellerApplication>(`/admin/sellers/${id}/reject`, {
            method: 'PATCH',
            body: { reason },
            auth: true,
        }),
    /** GET /api/products/mine — seller's own listings in all statuses; seller comes from the JWT. */
    myProducts: (query: ProductQuery = {}) =>
        apiRequest<Product[] | Paginated<Product>>(
            `/products/mine${toQuery({ limit: 100, ...query, seller: undefined })}`,
            { auth: true },
        ),
    uploadProductFile,
    createProduct: (body: CreateProductPayload) =>
        apiRequest<Product>('/products', { method: 'POST', body, auth: true }),
    updateProduct: (id: string, body: Record<string, unknown>) =>
        apiRequest<Product>(`/products/${id}`, {
            method: 'PATCH',
            body,
            auth: true,
        }),
    deleteProduct: (id: string) =>
        apiRequest<void>(`/products/${id}`, { method: 'DELETE', auth: true }),
};

export const adminApi = {
    users: () =>
        apiRequest<
            Record<string, unknown>[] | Paginated<Record<string, unknown>>
        >('/admin/users', { auth: true }),
    updateRole: (id: string, role: string) =>
        apiRequest<Record<string, unknown>>(`/admin/users/${id}/role`, {
            method: 'PATCH',
            body: { role },
            auth: true,
        }),
    blockUser: (id: string) =>
        apiRequest<Record<string, unknown>>(`/admin/users/${id}/block`, {
            method: 'PATCH',
            auth: true,
        }),
    unblockUser: (id: string) =>
        apiRequest<Record<string, unknown>>(`/admin/users/${id}/unblock`, {
            method: 'PATCH',
            auth: true,
        }),
    products: (query: ProductQuery = {}) =>
        apiRequest<Product[] | Paginated<Product>>(
            `/admin/products${toQuery({ ...query, limit: query.limit ?? 100 })}`,
            { auth: true },
        ),
    approveProduct: (id: string) =>
        apiRequest<Product>(`/admin/products/${id}/approve`, {
            method: 'PATCH',
            auth: true,
        }),
    rejectProduct: (id: string, reason: string) =>
        apiRequest<Product>(`/admin/products/${id}/reject`, {
            method: 'PATCH',
            body: { reason },
            auth: true,
        }),
    archiveProduct: (id: string) =>
        apiRequest<Product>(`/products/${id}`, {
            method: 'PATCH',
            body: { status: 'archived' },
            auth: true,
        }),
    dashboard: (role: 'buyer' | 'seller' | 'admin') =>
        apiRequest<Record<string, unknown>>(
            role === 'admin' ? '/admin/dashboard' : `/dashboard/${role}`,
            { auth: true },
        ),
};
