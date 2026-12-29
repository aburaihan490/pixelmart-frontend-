'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SearchBar({
    initialValue = '',
    placeholder = 'Search templates, UI kits, creators, software, tags…',
    className,
}: {
    initialValue?: string;
    placeholder?: string;
    className?: string;
}) {
    const router = useRouter();
    const [query, setQuery] = useState(initialValue);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const trimmed = query.trim();
        router.push(
            trimmed
                ? `/explore-products?q=${encodeURIComponent(trimmed)}`
                : '/explore-products',
        );
    };

    return (
        <form onSubmit={submit} className={cn('flex w-full gap-2', className)}>
            <div className="relative flex-1">
                <Search
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={placeholder}
                    aria-label="Search digital products"
                    className="field-input !h-12 !rounded-xl !pl-11 !pr-4 !text-sm shadow-sm"
                />
            </div>
            <button type="submit" className="btn btn-primary !h-12 !px-6">
                Search
            </button>
        </form>
    );
}
