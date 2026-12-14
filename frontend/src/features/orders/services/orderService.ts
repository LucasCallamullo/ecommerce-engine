// src/features/orders/services/orderService.ts
import { apiClient } from '@shared/api/apiClient';
import { ApiResponse } from '@/shared/types/apiTypes';
import {
  OrderRequest,
  OrderResponse,
  OrderSummaryResponse,
} from '../types/orderTypes';

export const orderService = {
  checkout: async (payload: OrderRequest): Promise<OrderResponse> => {
    const { data } = await apiClient.post<ApiResponse<OrderResponse>>(
      '/v1/orders/checkout',
      payload
    );
    return data.data!;
  },

  getAllOrders: async (): Promise<OrderSummaryResponse[]> => {
    const { data } = await apiClient.get<
      OrderSummaryResponse[] | { data: OrderSummaryResponse[] }
    >('/v1/orders/all'); 
    return 'data' in data && Array.isArray(data.data)
      ? data.data
      : (data as OrderSummaryResponse[]);
  },

  getMyOrders: async (): Promise<OrderSummaryResponse[]> => {
    const { data } = await apiClient.get<ApiResponse<OrderSummaryResponse[]>>(
      '/v1/orders'
    );
    return data.data!;
  },

  getOrderById: async (orderId: number): Promise<OrderResponse> => {
    const { data } = await apiClient.get<ApiResponse<OrderResponse>>(
      `/v1/orders/${orderId}`
    );
    return data.data!;
  },

  cancelOrder: async (orderId: number): Promise<void> => {
    await apiClient.post(`/v1/orders/${orderId}/cancel`);
  },
};