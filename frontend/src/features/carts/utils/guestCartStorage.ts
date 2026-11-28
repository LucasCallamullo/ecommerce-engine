// src/features/carts/utils/guestCartStorage.ts
import { AddCartItemPayload } from '../types/cartTypes';

const GUEST_CART_KEY = 'guest_cart';

export const guestCartStorage = {
  getItems: (): AddCartItemPayload[] => {
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveItems: (items: AddCartItemPayload[]): void => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  },

  addItem: (variantId: number, quantity: number, maxStock?: number): AddCartItemPayload[] => {
    const items = guestCartStorage.getItems();
    const existing = items.find((i) => i.variantId === variantId);

    if (existing) {
      const nextQty = existing.quantity + quantity;
      existing.quantity = maxStock !== undefined ? Math.min(nextQty, maxStock) : nextQty;
    } else {
      const initialQty = maxStock !== undefined ? Math.min(quantity, maxStock) : quantity;
      if (initialQty > 0) {
        items.push({ variantId, quantity: initialQty });
      }
    }

    guestCartStorage.saveItems(items);
    return items;
  },

  updateQuantity: (variantId: number, quantity: number, maxStock?: number): AddCartItemPayload[] => {
    const items = guestCartStorage.getItems();
    const clampedQty = maxStock !== undefined ? Math.min(quantity, maxStock) : quantity;

    const updated =
      clampedQty <= 0
        ? items.filter((i) => i.variantId !== variantId)
        : items.map((i) => (i.variantId === variantId ? { ...i, quantity: clampedQty } : i));

    guestCartStorage.saveItems(updated);
    return updated;
  },

  removeItem: (variantId: number): AddCartItemPayload[] => {
    const updated = guestCartStorage.getItems().filter((i) => i.variantId !== variantId);
    guestCartStorage.saveItems(updated);
    return updated;
  },

  clear: (): void => {
    localStorage.removeItem(GUEST_CART_KEY);
  },
};