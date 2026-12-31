'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { LogOut, Menu, ShoppingBag, LayoutDashboard, X } from 'lucide-react';
import { toast } from 'sonner';
import { Logo } from '@/components/ui/Brand';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCart } from '@/components/providers/CartProvider';
import { cn, dashboardPathFor } from '@/lib/utils';

const links = [
    { href: '/', label: 'Home' },
    { href: '/explore-products', label: 'Explore Products' },
    { href: '/become-a-seller', label: 'Become a Seller' },
];

export function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, isAuthenticated, loading, logout } = useAuth();
    const { count, setDrawerOpen } = useCart();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        toast.success('Signed out successfully');
        setMobileOpen(false);
        router.push('/');
        router.refresh();
    };

    return (
        <header className="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur-md">
            <div className="container-page flex h-[74px] items-center justify-between gap-4">
                <Logo />

                <nav
                    className="hidden items-center gap-1 md:flex"
                    aria-label="Main navigation"
                >
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                                'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                                pathname === link.href
                                    ? 'bg-surface-soft text-ink-strong'
                                    : 'text-muted hover:bg-surface-soft hover:text-ink-strong',
                            )}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                <div className="hidden items-center gap-2.5 md:flex">
                    {isAuthenticated && user?.role === 'buyer' && (
                        <button
                            type="button"
                            onClick={() => setDrawerOpen(true)}
                            className="btn btn-ghost btn-sm relative !px-2.5"
                            aria-label={`Cart with ${count} items`}
                        >
                            <ShoppingBag size={19} />
                            {count > 0 && (
                                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                                    {count}
                                </span>
                            )}
                        </button>
                    )}

                    {loading ? (
                        <div className="h-9 w-28 animate-pulse rounded-xl bg-surface-soft" />
                    ) : isAuthenticated && user ? (
                        <>
                            <Link
                                href={dashboardPathFor(user.role)}
                                className="btn btn-primary btn-sm"
                            >
                                <LayoutDashboard size={15} />
                                Dashboard
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="btn btn-outline btn-sm"
                                title="Log out"
                            >
                                <LogOut size={15} />
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="btn btn-ghost btn-sm"
                            >
                                Login
                            </Link>
                            <Link
                                href="/register"
                                className="btn btn-primary btn-sm"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>

                <button
                    type="button"
                    className="btn btn-ghost btn-sm p-2! flex! md:hidden!"
                    onClick={() => setMobileOpen((v) => !v)}
                    aria-label="Toggle menu"
                >
                    {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>

            {mobileOpen && (
                <div className="border-t border-line bg-background px-5 py-4 md:hidden">
                    <div className="flex flex-col gap-1">
                        {links.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMobileOpen(false)}
                                className={cn(
                                    'rounded-lg px-3 py-2.5 text-sm font-medium',
                                    pathname === link.href
                                        ? 'bg-surface-soft text-ink-strong'
                                        : 'text-muted',
                                )}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                    <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
                        {isAuthenticated && user ? (
                            <>
                                {user.role === 'buyer' && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMobileOpen(false);
                                            setDrawerOpen(true);
                                        }}
                                        className="btn btn-outline btn-block"
                                    >
                                        <ShoppingBag size={16} /> Cart ({count})
                                    </button>
                                )}
                                <Link
                                    href={dashboardPathFor(user.role)}
                                    onClick={() => setMobileOpen(false)}
                                    className="btn btn-primary btn-block"
                                >
                                    <LayoutDashboard size={16} /> Dashboard
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="btn btn-outline btn-block"
                                >
                                    <LogOut size={16} /> Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    onClick={() => setMobileOpen(false)}
                                    className="btn btn-outline btn-block"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    onClick={() => setMobileOpen(false)}
                                    className="btn btn-primary btn-block"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
