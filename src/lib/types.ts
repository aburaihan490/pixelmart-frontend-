export type Role = 'buyer' | 'seller' | 'admin';
export type UserStatus = 'active' | 'blocked';
export type ProductStatus = 'pending' | 'approved' | 'rejected' | 'archived';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'refunded';
export type OrderStatus = 'pending' | 'paid' | 'processing' | 'completed' | 'cancelled' | 'failed';

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    role: Role;
    status: UserStatus;
    phone?: string;
    bio?: string;
    createdAt?: string;
}

export interface Category {
    _id: string;
    name: string;
    slug: string;
    icon?: string;
    isActive?: boolean;
}

export interface SellerInfo {
    _id: string;
    name: string;
    email?: string;
    image?: string;
    bio?: string;
    shopName?: string;
    verified?: boolean;
    publishedCount?: number;
}

export interface Product {
    _id: string;
    name: string;
    slug: string;
    seller: string | SellerInfo;
    category: string | Category;
    shortDescription: string;
    description: string;
    thumbnail: string;
    previewImages: string[];
    fileKey?: string;
    fileType: string;
    fileSize: number;
    regularPrice: number;
    discountPrice?: number;
    tags: string[];
    status: ProductStatus;
    rejectionReason?: string;
    rating: number;
    reviewCount?: number;
    totalSales: number;
    updatedAt?: string;
    createdAt: string;
}

export interface Review {
    _id: string;
    user?: string | AuthUser;
    buyer?: string | AuthUser;
    reviewerName?: string;
    product?: string | Product;
    rating: number;
    comment: string;
    createdAt: string;
    updatedAt?: string;
}

export interface CartItem {
    _id?: string;
    product: string | Product;
    quantity: number;
}

export interface Cart {
    _id?: string;
    user?: string;
    items: CartItem[];
}

export interface OrderItem {
    _id?: string;
    product: string | Product;
    seller: string | SellerInfo;
    name: string;
    price: number;
    quantity: number;
    fileKey?: string;
}

export interface Order {
    _id: string;
    user: string | AuthUser;
    items: OrderItem[];
    subtotal?: number;
    discount?: number;
    total: number;
    status: OrderStatus;
    paymentStatus?: PaymentStatus;
    transactionId?: string;
    createdAt: string;
    updatedAt?: string;
}

export interface Payment {
    _id: string;
    tranId?: string;
    orderId?: string | Order;
    user?: string | AuthUser;
    gateway?: string;
    amount: number;
    status: PaymentStatus;
    validationDate?: string;
    createdAt: string;
}

export interface SellerApplication {
    _id: string;
    user?: string | AuthUser;
    shopName: string;
    shopSlug?: string;
    description: string;
    phone: string;
    address: string;
    documents?: string[];
    status: 'pending' | 'approved' | 'rejected';
    rejectionReason?: string;
    reviewedBy?: string | AuthUser;
    reviewedAt?: string;
    createdAt: string;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface Paginated<T> {
    items: T[];
    meta: PaginationMeta;
}

export interface ApiEnvelope<T> {
    statusCode: number;
    success: boolean;
    message: string;
    data?: T;
}

export interface CreateProductPayload {
    name: string;
    category: string;
    shortDescription: string;
    description: string;
    thumbnail: string;
    previewImages?: string[];
    fileKey: string;
    fileType: string;
    fileSize: number;
    regularPrice: number;
    discountPrice?: number;
    tags?: string[];
}

export interface ProductQuery {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    rating?: number;
    fileType?: string;
    sort?: 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'rating' | 'best_selling';
    status?: ProductStatus;
    seller?: string;
}
