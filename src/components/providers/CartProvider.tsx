'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';
import { toast } from 'sonner';
import { cartApi } from '@/lib/api';
import type { Cart, CartItem, Product } from '@/lib/types';
import { effectivePrice, getId } from '@/lib/utils';
import { useAuth } from './AuthProvider';

interface CartContextValue {
    items: CartItem[];
    count: number;
    subtotal: number;
    loading: boolean;
    drawerOpen: boolean;
    setDrawerOpen: (open: boolean) => void;
    refresh: () => Promise<void>;
    add: (productId: string, quantity?: number) => Promise<boolean>;
    update: (productId: string, quantity: number) => Promise<void>;
    remove: (productId: string) => Promise<void>;
    clearLocal: () => void;
}

const CartContext = createContext<CartContextValue>({
    items: [],
    count: 0,
    subtotal: 0,
    loading: false,
    drawerOpen: false,
    setDrawerOpen: () => {},
    refresh: async () => {},
    add: async () => false,
    update: async () => {},
    remove: async () => {},
    clearLocal: () => {},
});

export function CartProvider({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, user } = useAuth();
    const [items, setItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);

    const refresh = useCallback(async () => {
        if (!isAuthenticated || user?.role !== 'buyer') {
            setItems([]);
            return;
        }
        setLoading(true);
        try {
            const cart: Cart = await cartApi.get();
            setItems(cart.items || []);
        } catch {
            setItems([]);
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated, user?.role]);

    useEffect(() => {
        void Promise.resolve().then(refresh);
    }, [refresh]);

    const add = useCallback(
        async (productId: string, quantity = 1) => {
            try {
                const cart = await cartApi.modify({
                    product: productId,
                    quantity,
                    action: 'add',
                });
                setItems(cart.items || []);
                setDrawerOpen(true);
                toast.success('Added to your cart');
                return true;
            } catch (error) {
                toast.error(
                    error instanceof Error ? error.message : 'Could not add to cart',
                );
                return false;
            }
        },
        [],
    );

    const update = useCallback(async (productId: string, quantity: number) => {
        try {
            const cart = await cartApi.modify({
                product: productId,
                quantity,
                action: 'update',
            });
            setItems(cart.items || []);
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : 'Could not update cart',
            );
        }
    }, []);

    const remove = useCallback(async (productId: string) => {
        try {
            const cart = await cartApi.remove(productId);
            setItems(cart.items || []);
            toast.success('Removed from cart');
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : 'Could not remove item',
            );
        }
    }, []);

    const count = useMemo(
        () => items.reduce((sum, item) => sum + (item.quantity || 0), 0),
        [items],
    );
    const subtotal = useMemo(
        () =>
            items.reduce((sum, item) => {
                const product = item.product as Product | string;
                const price =
                    typeof product === 'object' && product
                        ? effectivePrice(product)
                        : 0;
                return sum + price * (item.quantity || 1);
            }, 0),
        [items],
    );

    const clearLocal = useCallback(() => setItems([]), []);

    const value = useMemo<CartContextValue>(
        () => ({
            items,
            count,
            subtotal,
            loading,
            drawerOpen,
            setDrawerOpen,
            refresh,
            add,
            update,
            remove,
            clearLocal,
        }),
        [
            items,
            count,
            subtotal,
            loading,
            drawerOpen,
            refresh,
            add,
            update,
            remove,
            clearLocal,
        ],
    );

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
    return useContext(CartContext);
}

export function cartItemProductId(item: CartItem): string {
    return getId(item.product);
}
