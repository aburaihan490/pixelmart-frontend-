import Link from 'next/link';
import { Mail, MapPin, Globe } from 'lucide-react';

function GithubIcon({ size = 17 }: { size?: number }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} aria-hidden="true">
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-1.96c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.15 1.18a10.94 10.94 0 0 1 5.73 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.58.23 2.75.11 3.04.73.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
        </svg>
    );
}

function LinkedinIcon({ size = 17 }: { size?: number }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} aria-hidden="true">
            <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
        </svg>
    );
}
import { XIcon } from '@/components/ui/Brand';

const quickLinks = [
    { href: '/', label: 'Home' },
    { href: '/explore-products', label: 'Explore Products' },
    { href: '/become-a-seller', label: 'Become a Seller' },
    { href: '/about', label: 'About Us' },
    { href: '/contact', label: 'Contact' },
];

const legalLinks = [
    { href: '/privacy-policy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms & Conditions' },
];

export function Footer() {
    return (
        <footer className="mt-auto border-t border-line bg-ink-strong text-slate-300">
            <div className="container-page py-14">
                <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <div className="inline-flex items-center gap-2.5">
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
                                Pixel
                                <span className="text-indigo-400">Mart</span>
                            </span>
                        </div>
                        <p className="mt-4 text-sm leading-relaxed text-slate-400">
                            A curated multi-vendor marketplace for templates, UI
                            kits, source code, graphics, and digital resources
                            built by independent creators.
                        </p>
                        <div className="mt-5 flex items-center gap-2">
                            <a
                                href="https://x.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="PixelMart on X"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-300 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
                            >
                                <XIcon className="h-4 w-4" />
                            </a>
                            <a
                                href="https://github.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="PixelMart on GitHub"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-300 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
                            >
                                {/* <GithubIcon /> */}
                            </a>
                            <a
                                href="https://linkedin.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="PixelMart on LinkedIn"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-300 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
                            >
                                {/* <LinkedinIcon /> */}
                            </a>
                        </div>
                    </div>

                    <div>
                        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                            Quick Links
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {quickLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-slate-400 transition-colors hover:text-white"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                            Contact
                        </h3>
                        <ul className="mt-4 space-y-3 text-sm text-slate-400">
                            <li className="flex items-center gap-2.5">
                                <Mail size={16} className="text-indigo-400" />
                                <a
                                    href="mailto:hello@pixelmart.io"
                                    className="hover:text-white"
                                >
                                    hello@pixelmart.io
                                </a>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <MapPin size={16} className="text-indigo-400" />
                                <span>Dhaka, Bangladesh</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Globe size={16} className="text-indigo-400" />
                                <span>Worldwide digital delivery</span>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                            Legal
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {legalLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-slate-400 transition-colors hover:text-white"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
                            <p className="text-xs font-semibold text-white">
                                Built for creators
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                Keep 90% of every sale. Instant, secure
                                downloads for every buyer.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
                    <p>
                        © {new Date().getFullYear()} PixelMart. All rights
                        reserved.
                    </p>
                    <p>Crafted for digital makers &amp; curious buyers.</p>
                </div>
            </div>
        </footer>
    );
}
