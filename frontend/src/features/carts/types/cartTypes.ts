// src/features/carts/types/cartTypes.ts

export interface CartItem {
  variantId: number;
  productSlug: string;
  variantName: string;
  mainImageUrl: string | null;
  size: string | null;
  color: string | null;
  quantity: number;
  availableStock: number;
  unitPriceArs: number;
  comparisonPriceArs: number | null;
  discountPercentageArs: number;
  finalUnitPriceArs: number;
  subtotalArs: number;
  isAvailable: boolean;
  stockWarning: string | null;
}

export interface Cart {
  cartId: number;
  userId: string;
  items: CartItem[];
  totalItems: number;
  totalOriginalArs: number;
  totalDiscountArs: number;
  totalFinalArs: number;
  hasStockIssues: boolean;
}

export interface AddCartItemPayload {
  variantId: number;
  quantity: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
}

export interface MergeCartPayload {
  items: AddCartItemPayload[];
}