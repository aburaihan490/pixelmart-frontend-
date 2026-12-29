import type { Metadata } from 'next';
import { DM_Sans, Space_Grotesk } from 'next/font/google';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { CartProvider } from '@/components/providers/CartProvider';
import './globals.css';

const dmSans = DM_Sans({
    variable: '--font-dm-sans',
    subsets: ['latin'],
    display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
    variable: '--font-space-grotesk',
    subsets: ['latin'],
    display: 'swap',
});

export const metadata: Metadata = {
    title: {
        default: 'PixelMart — Digital Product Marketplace',
        template: '%s | PixelMart',
    },
    description:
        'Discover, buy, and securely download premium templates, UI kits, source code, graphics, and creative digital assets from independent creators.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
    return (
        <html
            lang="en"
            className={`${dmSans.variable} ${spaceGrotesk.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <AuthProvider>
                    <CartProvider>{children}</CartProvider>
                </AuthProvider>
                <Toaster
                    position="top-right"
                    richColors
                    closeButton
                    toastOptions={{ duration: 4000 }}
                />
            </body>
        </html>
    );
}
