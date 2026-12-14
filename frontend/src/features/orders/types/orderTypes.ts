// src/features/orders/types/orderTypes.ts
export type OrderStatus =
  | 'PendingPayment'
  | 'Paid'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Expired';

export interface OrderRequest {
  recipientName: string;
  recipientPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingProvince: string;
  shippingPostalCode: string;
  notes?: string;
}

export interface OrderItemResponse {
  id: number;
  productId: number;
  productVariantId: number;
  productName: string;
  variantName: string;
  sku: string;
  imageUrl?: string | null;
  unitPriceArs: number;
  discountPercentageArs: number;
  finalUnitPriceArs: number;
  quantity: number;
  lineTotalArs: number;
  status: string;
}

export interface OrderResponse {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  subtotalArs: number;
  totalDiscountArs: number;
  shippingCostArs: number;
  totalAmountArs: number;
  recipientName: string;
  recipientPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingProvince: string;
  shippingPostalCode: string;
  notes?: string | null;
  expiresAt: string;
  paidAt?: string | null;
  createdAt: string;
  items: OrderItemResponse[];
}

export interface OrderSummaryResponse {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  totalAmountArs: number;
  totalItems: number;
  expiresAt: string;
  createdAt: string;
}

