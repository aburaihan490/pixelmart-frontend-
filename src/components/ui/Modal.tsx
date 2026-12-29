'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

export function Modal({
    open,
    onClose,
    title,
    children,
    maxWidth = 'max-w-lg',
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    maxWidth?: string;
}) {
    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <div
                        className="absolute inset-0 bg-ink-strong/55 backdrop-blur-sm"
                        onClick={onClose}
                        aria-hidden="true"
                    />
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-label={title}
                        className={`card-surface relative z-10 w-full ${maxWidth} max-h-[90vh] overflow-y-auto p-6 shadow-2xl`}
                        initial={{ opacity: 0, y: 18, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 12, scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="mb-5 flex items-center justify-between gap-4">
                            <h3 className="font-display text-xl font-bold text-ink-strong">
                                {title}
                            </h3>
                            <button
                                type="button"
                                onClick={onClose}
                                className="btn btn-ghost btn-sm !p-2"
                                aria-label="Close dialog"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        {children}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
