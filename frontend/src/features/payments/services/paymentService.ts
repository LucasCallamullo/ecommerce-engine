// src/features/payments/services/paymentService.ts
import { apiClient } from '@shared/api/apiClient';
// import { ApiResponse } from '@/shared/types/apiTypes';
import { PaymentPreferenceResponse } from '../types/paymentTypes';

export const paymentService = {
  createCheckoutPreference: async (
    orderId: number
  ): Promise<PaymentPreferenceResponse> => {
    const { data } = await apiClient.post<
      PaymentPreferenceResponse | { data: PaymentPreferenceResponse }
    >(`/v1/payments/checkout/${orderId}`);

    return 'data' in data && data.data ? data.data : (data as PaymentPreferenceResponse);
  },
};
