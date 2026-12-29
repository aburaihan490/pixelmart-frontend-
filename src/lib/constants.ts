export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const FILE_TYPES = [
    'fig',
    'sketch',
    'xd',
    'psd',
    'zip',
    'pdf',
    'epub',
    'pptx',
    'docx',
    'html',
    'js',
    'tsx',
    'svg',
    'png',
    'mp4',
] as const;

export const PRODUCT_SORT_OPTIONS = [
    { value: 'newest', label: 'Recently Added' },
    { value: 'best_selling', label: 'Best Selling' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'rating', label: 'Top Rated' },
] as const;

export const DASHBOARD_HOME: Record<'buyer' | 'seller' | 'admin', string> = {
    buyer: '/dashboard/buyer',
    seller: '/dashboard/seller',
    admin: '/dashboard/admin',
};

export const STATUS_COLORS: Record<string, string> = {
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    processing: 'bg-sky-50 text-sky-700 border-sky-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    failed: 'bg-rose-50 text-rose-700 border-rose-200',
    cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
    archived: 'bg-slate-100 text-slate-600 border-slate-200',
    blocked: 'bg-rose-50 text-rose-700 border-rose-200',
    refunded: 'bg-purple-50 text-purple-700 border-purple-200',
};
