// src/features/carts/services/cartService.ts
import { apiClient } from '@shared/api/apiClient';
import { ApiResponse } from '@/shared/types/apiTypes';
import {
  AddCartItemPayload,
  Cart,
  MergeCartPayload,
  UpdateCartItemPayload,
} from '../types/cartTypes'; 

export const cartService = {
  getMyCart: async (): Promise<Cart> => {
    const { data } = await apiClient.get<ApiResponse<Cart>>('/v1/cart');
    return data.data!;
  },

  addItem: async (payload: AddCartItemPayload): Promise<Cart> => {
    const { data } = await apiClient.post<ApiResponse<Cart>>('/v1/cart/items', payload);
    return data.data!;
  },

  updateItemQuantity: async (variantId: number, payload: UpdateCartItemPayload): Promise<Cart> => {
    const { data } = await apiClient.patch<ApiResponse<Cart>>(
      `/v1/cart/items/${variantId}`,
      payload
    );
    return data.data!;
  },

  removeItem: async (variantId: number): Promise<Cart> => {
    const { data } = await apiClient.delete<ApiResponse<Cart>>(`/v1/cart/items/${variantId}`);
    return data.data!;
  },

  mergeCart: async (payload: MergeCartPayload): Promise<Cart> => {
    const { data } = await apiClient.post<ApiResponse<Cart>>('/v1/cart/merge', payload);
    return data.data!;
  },

  clearCart: async (): Promise<void> => {
    await apiClient.delete('/v1/cart');
  },
};