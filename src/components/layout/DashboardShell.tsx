'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import {
    BadgeDollarSign,
    BarChart3,
    Boxes,
    CreditCard,
    Download,
    FilePlus2,
    Home,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    ReceiptText,
    ShoppingBag,
    Star,
    Store,
    UserCircle2,
    UserCog,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/AuthProvider';
import { dashboardPathFor } from '@/lib/utils';
import type { Role } from '@/lib/types';

interface NavItem {
    href: string;
    label: string;
    icon: typeof LayoutDashboard;
}

const NAV: Record<Role, NavItem[]> = {
    buyer: [
        { href: '/dashboard/buyer', label: 'Overview', icon: LayoutDashboard },
        {
            href: '/dashboard/buyer/purchases',
            label: 'My Purchases',
            icon: ShoppingBag,
        },
        {
            href: '/dashboard/buyer/downloads',
            label: 'Downloads',
            icon: Download,
        },
        { href: '/dashboard/buyer/reviews', label: 'My Reviews', icon: Star },
        {
            href: '/dashboard/buyer/profile',
            label: 'Profile',
            icon: UserCircle2,
        },
    ],
    seller: [
        { href: '/dashboard/seller', label: 'Overview', icon: LayoutDashboard },
        {
            href: '/dashboard/seller/products/add',
            label: 'Add Product',
            icon: FilePlus2,
        },
        {
            href: '/dashboard/seller/products',
            label: 'My Products',
            icon: Package,
        },
        { href: '/dashboard/seller/sales', label: 'Sales', icon: ReceiptText },
        {
            href: '/dashboard/seller/earnings',
            label: 'Earnings',
            icon: BadgeDollarSign,
        },
        { href: '/dashboard/seller/reviews', label: 'Reviews', icon: Star },
        {
            href: '/dashboard/seller/profile',
            label: 'Profile',
            icon: UserCircle2,
        },
    ],
    admin: [
        { href: '/dashboard/admin', label: 'Overview', icon: BarChart3 },
        {
            href: '/dashboard/admin/users',
            label: 'User Management',
            icon: UserCog,
        },
        {
            href: '/dashboard/admin/sellers',
            label: 'Seller Applications',
            icon: Store,
        },
        {
            href: '/dashboard/admin/products',
            label: 'Product Management',
            icon: Boxes,
        },
        {
            href: '/dashboard/admin/orders',
            label: 'Order Management',
            icon: ShoppingBag,
        },
        {
            href: '/dashboard/admin/payments',
            label: 'Payment Management',
            icon: CreditCard,
        },
        {
            href: '/dashboard/admin/reviews',
            label: 'Review Management',
            icon: Star,
        },
    ],
};

function titleFor(pathname: string): string {
    const item = Object.values(NAV)
        .flat()
        .filter(
            (i) =>
                i.href !== '/dashboard/buyer' &&
                i.href !== '/dashboard/seller' &&
                i.href !== '/dashboard/admin',
        )
        .sort((a, b) => b.href.length - a.href.length)
        .find((i) => pathname.startsWith(i.href));
    return item?.label || 'Overview';
}

export function DashboardShell({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);

    if (!user) return null;
    const nav = NAV[user.role] || NAV.buyer;
    const title = titleFor(pathname);

    const handleLogout = async () => {
        await logout();
        toast.success('Signed out successfully');
        router.push('/');
    };

    // active nav
    const activeHref = nav
        .filter(
            (item) =>
                pathname === item.href || pathname.startsWith(`${item.href}/`),
        )
        .sort((a, b) => b.href.length - a.href.length)[0]?.href;

    const sidebar = (
        <div className="flex h-full flex-col">
            <div className="flex h-18.5 items-center border-b border-white/10 px-5">
                <Link href="/" className="inline-flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-ink-strong">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-5 w-5"
                            aria-hidden="true"
                        >
                            <rect
                                x="3"
                                y="3"
                                width="7"
                                height="7"
                                rx="1.5"
                                fill="#FF6B4A"
                            />
                            <rect
                                x="14"
                                y="3"
                                width="7"
                                height="7"
                                rx="1.5"
                                fill="#111827"
                            />
                            <rect
                                x="3"
                                y="14"
                                width="7"
                                height="7"
                                rx="1.5"
                                fill="#818CF8"
                            />
                            <rect
                                x="14"
                                y="14"
                                width="7"
                                height="7"
                                rx="1.5"
                                fill="#111827"
                                opacity="0.4"
                            />
                        </svg>
                    </span>
                    <span className="font-display text-lg font-bold tracking-tight text-white">
                        Pixel<span className="text-indigo-400">Mart</span>
                    </span>
                </Link>
            </div>

            <div className="px-5 py-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-300">
                    {user.role} workspace
                </p>
            </div>

            <nav
                className="flex-1 space-y-1 overflow-y-auto px-3"
                aria-label="Dashboard navigation"
            >
                {nav.map((item) => {
                    const Icon = item.icon;
                    const active = item.href === activeHref;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                                active
                                    ? 'bg-white text-ink-strong shadow-sm'
                                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            <Icon size={17} />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-indigo-500/30 font-display text-sm font-bold text-white">
                        {user.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={user.image}
                                alt={user.name}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            user.name.charAt(0).toUpperCase()
                        )}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                            {user.name}
                        </p>
                        <p className="truncate text-[11px] capitalize text-slate-400">
                            {user.role}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="mt-3 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                    <LogOut size={16} /> Logout
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-background">
            <aside className="hidden w-64 shrink-0 bg-ink-strong lg:block">
                <div className="sticky top-0 h-screen">{sidebar}</div>
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="absolute inset-0 bg-ink-strong/60"
                        onClick={() => setMobileOpen(false)}
                    />
                    <aside className="relative z-10 h-full w-72 bg-ink-strong">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(false)}
                            className="absolute right-3 top-5 z-20 rounded-lg p-2 text-white"
                            aria-label="Close navigation"
                        >
                            <X size={20} />
                        </button>
                        {sidebar}
                    </aside>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-[74px] items-center justify-between gap-4 border-b border-line bg-background/90 px-5 backdrop-blur-md sm:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="btn btn-ghost btn-sm !p-2 lg:hidden"
                            aria-label="Open navigation"
                        >
                            <Menu size={20} />
                        </button>
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                                {user.role} Dashboard
                            </p>
                            <h1 className="font-display text-lg font-bold leading-tight text-ink-strong sm:text-xl">
                                {title}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/"
                            className="btn btn-outline btn-sm hidden sm:inline-flex"
                        >
                            <Home size={15} /> View Site
                        </Link>
                        <Link
                            href="/profile"
                            className="btn btn-ghost btn-sm"
                            title="Profile"
                        >
                            <UserCircle2 size={18} />
                            <span className="hidden md:inline">
                                {user.name}
                            </span>
                        </Link>
                    </div>
                </header>

                <main className="flex-1 px-5 py-8 sm:px-8">{children}</main>
            </div>
        </div>
    );
}
