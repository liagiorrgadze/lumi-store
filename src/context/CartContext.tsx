import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, extractApiError } from '../lib/api';
import { useAuth } from './AuthContext';
import type { CartItem, Product } from '../types';

const GUEST_CART_KEY = 'lumi_guest_cart';
const GUEST_WISHLIST_KEY = 'lumi_guest_wishlist';
export const FREE_SHIPPING_THRESHOLD = 250;
export const STANDARD_SHIPPING_FEE = 18;

interface CartContextValue {
  cartItems: CartItem[];
  wishlistItems: Product[];
  cartCount: number;
  subtotal: number;
  deliveryCost: number;
  total: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, size: string, color: string, quantity?: number) => Promise<void>;
  updateCartQuantity: (itemId: string | number, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string | number) => Promise<void>;
  clearLocalCartAfterOrder: () => void;
  toggleWishlist: (product: Product) => Promise<void>;
  isInWishlist: (productId: number) => boolean;
  notice: string | null;
  clearNotice: () => void;
  showNotice: (msg: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const sanitizeCartItems = (items: unknown): CartItem[] => {
  if (!Array.isArray(items)) return [];
  return items.filter(
    (item): item is CartItem =>
      Boolean(item) &&
      typeof item === 'object' &&
      Boolean((item as CartItem).product) &&
      typeof (item as CartItem).product?.price === 'number' &&
      typeof (item as CartItem).quantity === 'number'
  );
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3600);
    return () => clearTimeout(timer);
  }, [notice]);

  const loadGuestCart = (): CartItem[] => {
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      if (!raw) return [];
      return sanitizeCartItems(JSON.parse(raw));
    } catch {
      return [];
    }
  };

  const loadGuestWishlist = (): Product[] => {
    try {
      const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((p): p is Product => Boolean(p && typeof p.id !== 'undefined')) : [];
    } catch {
      return [];
    }
  };

  useEffect(() => {
    if (authLoading) return;

    const syncAndFetch = async () => {
      if (user) {
        try {
          const guestCart = loadGuestCart();
          if (guestCart.length > 0) {
            const res = await api.post<{ items: CartItem[] }>('/cart/sync', {
              items: guestCart.map((i) => ({
                productId: i.productId,
                size: i.size,
                color: i.color,
                quantity: i.quantity,
              })),
            });
            setCartItems(sanitizeCartItems(res.data?.items));
            localStorage.removeItem(GUEST_CART_KEY);
          } else {
            const res = await api.get<{ items: CartItem[] }>('/cart');
            setCartItems(sanitizeCartItems(res.data?.items));
          }

          const guestWishlist = loadGuestWishlist();
          if (guestWishlist.length > 0) {
            const res = await api.post<{ items: Product[] }>('/wishlist/sync', {
              productIds: guestWishlist.map((p) => p.id),
            });
            setWishlistItems(Array.isArray(res.data?.items) ? res.data.items.filter(Boolean) : []);
            localStorage.removeItem(GUEST_WISHLIST_KEY);
          } else {
            const res = await api.get<{ items: Product[] }>('/wishlist');
            setWishlistItems(Array.isArray(res.data?.items) ? res.data.items.filter(Boolean) : []);
          }
        } catch {
          // Ignore transient fetch issues
        }
      } else {
        setCartItems(loadGuestCart());
        setWishlistItems(loadGuestWishlist());
      }
    };

    syncAndFetch();
  }, [user, authLoading]);

  const persistGuestCart = (items: CartItem[]) => {
    const safe = sanitizeCartItems(items);
    setCartItems(safe);
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(safe));
  };

  const persistGuestWishlist = (items: Product[]) => {
    setWishlistItems(items);
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(items));
  };

  const addToCart = async (product: Product, size: string, color: string, quantity = 1) => {
    if (product.stockQuantity <= 0) {
      throw new Error('This item is currently out of stock.');
    }

    if (user) {
      try {
        const res = await api.post<{ items: CartItem[] }>('/cart', {
          productId: product.id,
          size,
          color,
          quantity,
        });
        setCartItems(sanitizeCartItems(res.data?.items));
        setIsCartOpen(true);
        showNotice(`Added ${product.name} to your bag.`);
      } catch (err) {
        throw new Error(extractApiError(err, 'Could not add item to bag'));
      }
    } else {
      const current = [...cartItems];
      const key = `${product.id}-${size}-${color}`;
      const idx = current.findIndex((i) => `${i.productId}-${i.size}-${i.color}` === key);
      const existingQty = idx >= 0 ? current[idx].quantity : 0;
      const nextQty = existingQty + quantity;
      if (nextQty > product.stockQuantity) {
        throw new Error(`Only ${product.stockQuantity} unit(s) available in stock.`);
      }
      if (idx >= 0) {
        current[idx] = { ...current[idx], quantity: nextQty, product };
      } else {
        current.unshift({
          id: key,
          productId: product.id,
          size,
          color,
          quantity,
          product,
        });
      }
      persistGuestCart(current);
      setIsCartOpen(true);
      showNotice(`Added ${product.name} to your bag.`);
    }
  };

  const updateCartQuantity = async (itemId: string | number, quantity: number) => {
    if (quantity < 1) return;
    if (user) {
      try {
        const res = await api.put<{ items: CartItem[] }>(`/cart/${itemId}`, { quantity });
        setCartItems(sanitizeCartItems(res.data?.items));
      } catch (err) {
        showNotice(extractApiError(err, 'Stock limit reached'));
      }
    } else {
      const target = cartItems.find((i) => i.id === itemId);
      if (!target) return;
      if (quantity > target.product.stockQuantity) {
        showNotice(`Only ${target.product.stockQuantity} unit(s) available in stock.`);
        return;
      }
      persistGuestCart(cartItems.map((i) => (i.id === itemId ? { ...i, quantity } : i)));
    }
  };

  const removeFromCart = async (itemId: string | number) => {
    if (user) {
      try {
        const res = await api.delete<{ items: CartItem[] }>(`/cart/${itemId}`);
        setCartItems(sanitizeCartItems(res.data?.items));
      } catch (err) {
        showNotice(extractApiError(err, 'Could not remove item'));
      }
    } else {
      persistGuestCart(cartItems.filter((i) => i.id !== itemId));
    }
  };

  const clearLocalCartAfterOrder = () => {
    setCartItems([]);
    localStorage.removeItem(GUEST_CART_KEY);
  };

  const toggleWishlist = async (product: Product) => {
    if (user) {
      try {
        const res = await api.post<{ items: Product[]; wished: boolean }>('/wishlist/toggle', {
          productId: product.id,
        });
        setWishlistItems(Array.isArray(res.data?.items) ? res.data.items.filter(Boolean) : []);
        showNotice(res.data.wished ? `Saved ${product.name} to wishlist.` : `Removed ${product.name} from wishlist.`);
      } catch (err) {
        showNotice(extractApiError(err, 'Could not update wishlist'));
      }
    } else {
      const exists = wishlistItems.some((p) => p.id === product.id);
      const next = exists ? wishlistItems.filter((p) => p.id !== product.id) : [product, ...wishlistItems];
      persistGuestWishlist(next);
      showNotice(exists ? `Removed ${product.name} from wishlist.` : `Saved ${product.name} to wishlist.`);
    }
  };

  const isInWishlist = (productId: number) => wishlistItems.some((p) => p.id === productId);

  const safeCartItems = sanitizeCartItems(cartItems);
  const cartCount = safeCartItems.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = Number(
    safeCartItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0).toFixed(2)
  );
  const deliveryCost = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = Number((subtotal + deliveryCost).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        cartItems: safeCartItems,
        wishlistItems,
        cartCount,
        subtotal,
        deliveryCost,
        total,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearLocalCartAfterOrder,
        toggleWishlist,
        isInWishlist,
        notice,
        clearNotice: () => setNotice(null),
        showNotice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}