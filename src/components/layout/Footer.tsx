import Link from 'next/link';
import { Mail, MapPin, Globe } from 'lucide-react';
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
                                {/* <Github size={17} /> */}
                            </a>
                            <a
                                href="https://linkedin.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="PixelMart on LinkedIn"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-300 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
                            >
                                <Linkedin size={17} />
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
