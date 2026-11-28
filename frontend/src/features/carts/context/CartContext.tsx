// src/features/carts/context/CartContext.tsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { useAuth } from '@features/auth/context/AuthContext';
import { apiClient } from '@shared/api/apiClient';
import { ApiResponse } from '@/shared/types/apiTypes';
import { cartService } from '../services/cartService';
import { guestCartStorage } from '../utils/guestCartStorage';
import { AddCartItemPayload, Cart, CartItem } from '../types/cartTypes';

interface PublicVariantDto {
  id: number;
  productSlug?: string;
  name: string;
  mainImageUrl?: string | null;
  size?: string | null;
  color?: string | null;
  stock: number;
  isActive: boolean;
  priceArs: number;
  comparisonPriceArs?: number | null;
  discountPercentageArs?: number;
  finalPriceArs?: number;
}

interface CartContextValue {
  cart: Cart | null;
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;
  isOpen: boolean;
  totalItems: number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (variantId: number, quantity?: number, autoOpen?: boolean) => Promise<void>;
  updateItemQuantity: (variantId: number, quantity: number) => Promise<void>;
  removeItem: (variantId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const EMPTY_GUEST_CART: Cart = {
  cartId: 0,
  userId: '',
  items: [],
  totalItems: 0,
  totalOriginalArs: 0,
  totalDiscountArs: 0,
  totalFinalArs: 0,
  hasStockIssues: false,
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const prevAuthRef = useRef<boolean>(isAuthenticated);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  // Hydrates localStorage guest items with live product variant prices and stock
  const buildGuestCart = useCallback(async (guestItems: AddCartItemPayload[]): Promise<Cart> => {
    if (guestItems.length === 0) return EMPTY_GUEST_CART;

    const { data } = await apiClient.get<ApiResponse<PublicVariantDto[]>>('/v1/variants');
    const allVariants = data.data ?? [];
    const variantMap = new Map<number, PublicVariantDto>(allVariants.map((v) => [v.id, v]));

    const items: CartItem[] = [];
    let totalOriginal = 0;
    let totalFinal = 0;
    let totalItems = 0;
    let hasStockIssues = false;

    for (const entry of guestItems) {
      const variant = variantMap.get(entry.variantId);
      if (!variant) {
        hasStockIssues = true;
        items.push({
          variantId: entry.variantId,
          productSlug: '',
          variantName: 'Unavailable Product',
          mainImageUrl: null,
          size: null,
          color: null,
          quantity: entry.quantity,
          availableStock: 0,
          unitPriceArs: 0,
          comparisonPriceArs: null,
          discountPercentageArs: 0,
          finalUnitPriceArs: 0,
          subtotalArs: 0,
          isAvailable: false,
          stockWarning: 'This product is no longer available.',
        });
        continue;
      }

      const finalUnit = variant.finalPriceArs ?? variant.priceArs;
      const isAvailable = variant.isActive && variant.stock >= entry.quantity;
      let warning: string | null = null;

      if (!variant.isActive || variant.stock === 0) {
        hasStockIssues = true;
        warning = 'Out of stock.';
      } else if (variant.stock < entry.quantity) {
        hasStockIssues = true;
        warning = `Only ${variant.stock} unit(s) left in stock.`;
      }

      totalOriginal += variant.priceArs * entry.quantity;
      totalFinal += finalUnit * entry.quantity;
      totalItems += entry.quantity;

      items.push({
        variantId: variant.id,
        productSlug: variant.productSlug ?? '',
        variantName: variant.name,
        mainImageUrl: variant.mainImageUrl ?? null,
        size: variant.size ?? null,
        color: variant.color ?? null,
        quantity: entry.quantity,
        availableStock: variant.stock,
        unitPriceArs: variant.priceArs,
        comparisonPriceArs: variant.comparisonPriceArs ?? null,
        discountPercentageArs: variant.discountPercentageArs ?? 0,
        finalUnitPriceArs: finalUnit,
        subtotalArs: finalUnit * entry.quantity,
        isAvailable,
        stockWarning: warning,
      });
    }

    return {
      cartId: 0,
      userId: '',
      items,
      totalItems,
      totalOriginalArs: totalOriginal,
      totalDiscountArs: totalOriginal - totalFinal,
      totalFinalArs: totalFinal,
      hasStockIssues,
    };
  }, []);

  const refreshCart = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (isAuthenticated) {
        const guestItems = guestCartStorage.getItems();
        if (guestItems.length > 0) {
          const merged = await cartService.mergeCart({ items: guestItems });
          guestCartStorage.clear();
          setCart(merged);
        } else {
          const serverCart = await cartService.getMyCart();
          setCart(serverCart);
        }
      } else {
        const guestItems = guestCartStorage.getItems();
        const hydrated = await buildGuestCart(guestItems);
        setCart(hydrated);
      }
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not load shopping cart.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, buildGuestCart]);

  // Initial load & automatic merge when user logs in
  useEffect(() => {
    const justLoggedOut = prevAuthRef.current && !isAuthenticated;
    prevAuthRef.current = isAuthenticated;

    if (justLoggedOut) {
      setCart(EMPTY_GUEST_CART);
      setIsLoading(false);
      return;
    }

    refreshCart();
  }, [isAuthenticated, refreshCart]);

  const addItem = useCallback(
    async (variantId: number, quantity = 1, autoOpen = true) => {
      setIsUpdating(true);
      setError(null);
      try {
        if (isAuthenticated) {
          const updated = await cartService.addItem({ variantId, quantity });
          setCart(updated);
        } else {
          const updatedGuest = guestCartStorage.addItem(variantId, quantity);
          const hydrated = await buildGuestCart(updatedGuest);
          setCart(hydrated);
        }
        if (autoOpen) setIsOpen(true);
      } catch (err: unknown) {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Failed to add item to cart.';
        setError(message);
        throw err;
      } finally {
        setIsUpdating(false);
      }
    },
    [isAuthenticated, buildGuestCart]
  );

  const updateItemQuantity = useCallback(
    async (variantId: number, quantity: number) => {
      setIsUpdating(true);
      setError(null);
      try {
        if (quantity <= 0) {
          await removeItem(variantId);
          return;
        }
        if (isAuthenticated) {
          const updated = await cartService.updateItemQuantity(variantId, { quantity });
          setCart(updated);
        } else {
          const updatedGuest = guestCartStorage.updateQuantity(variantId, quantity);
          const hydrated = await buildGuestCart(updatedGuest);
          setCart(hydrated);
        }
      } catch (err: unknown) {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Failed to update quantity.';
        setError(message);
      } finally {
        setIsUpdating(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isAuthenticated, buildGuestCart]
  );

  const removeItem = useCallback(
    async (variantId: number) => {
      setIsUpdating(true);
      setError(null);
      try {
        if (isAuthenticated) {
          const updated = await cartService.removeItem(variantId);
          setCart(updated);
        } else {
          const updatedGuest = guestCartStorage.removeItem(variantId);
          const hydrated = await buildGuestCart(updatedGuest);
          setCart(hydrated);
        }
      } catch (err: unknown) {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Failed to remove item.';
        setError(message);
      } finally {
        setIsUpdating(false);
      }
    },
    [isAuthenticated, buildGuestCart]
  );

  const clearCart = useCallback(async () => {
    setIsUpdating(true);
    setError(null);
    try {
      if (isAuthenticated) {
        await cartService.clearCart();
        setCart((prev) =>
          prev
            ? {
                ...prev,
                items: [],
                totalItems: 0,
                totalOriginalArs: 0,
                totalDiscountArs: 0,
                totalFinalArs: 0,
                hasStockIssues: false,
              }
            : EMPTY_GUEST_CART
        );
      } else {
        guestCartStorage.clear();
        setCart(EMPTY_GUEST_CART);
      }
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to clear cart.';
      setError(message);
    } finally {
      setIsUpdating(false);
    }
  }, [isAuthenticated]);

  const totalItems = cart?.totalItems ?? 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        isUpdating,
        error,
        isOpen,
        totalItems,
        openCart,
        closeCart,
        toggleCart,
        addItem,
        updateItemQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCartContext must be used within a CartProvider');
  }
  return ctx;
}