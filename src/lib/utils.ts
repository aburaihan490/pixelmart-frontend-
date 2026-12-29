export function cn(...classes: Array<string | false | null | undefined>): string {
    return classes.filter(Boolean).join(' ');
}

export function formatPrice(amount?: number | null): string {
    if (amount === undefined || amount === null || Number.isNaN(amount)) return '৳0';
    return `৳${Number(amount).toLocaleString('en-US', {
        maximumFractionDigits: 0,
    })}`;
}

export function formatDate(value?: string | Date | null): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export function formatDateTime(value?: string | Date | null): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function formatFileSize(bytes?: number | null): string {
    if (!bytes || bytes <= 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function effectivePrice(product: {
    regularPrice: number;
    discountPrice?: number;
}): number {
    return product.discountPrice ?? product.regularPrice;
}

export function discountPercent(product: {
    regularPrice: number;
    discountPrice?: number;
}): number {
    if (
        !product.discountPrice ||
        product.discountPrice >= product.regularPrice ||
        product.regularPrice <= 0
    ) {
        return 0;
    }
    return Math.round(
        ((product.regularPrice - product.discountPrice) / product.regularPrice) * 100,
    );
}

export function getId(value: unknown): string {
    if (typeof value === 'string') return value;
    if (value && typeof value === 'object' && '_id' in value) {
        return String((value as { _id: unknown })._id);
    }
    return '';
}

export function getPopulated<T>(value: T | string | undefined | null): T | null {
    if (!value) return null;
    if (typeof value === 'object') return value as T;
    return null;
}

export function dashboardPathFor(role?: string): string {
    if (role === 'admin') return '/dashboard/admin';
    if (role === 'seller') return '/dashboard/seller';
    return '/dashboard/buyer';
}

export function validatePassword(password: string): string | null {
    if (password.length < 6) {
        return 'Password must be at least 6 characters long';
    }
    if (!/[A-Z]/.test(password)) {
        return 'Password must contain at least one uppercase letter';
    }
    if (!/[a-z]/.test(password)) {
        return 'Password must contain at least one lowercase letter';
    }
    return null;
}

export function slugify(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
