import { api } from './apiClient';
import { Payment } from '@/types';

export type ResidentPaymentMethod = Payment['paymentMethod'];

export interface CheckoutRequestResponse {
  resident: {
    id: string;
    status: 'checkout-pending';
    checkOutDate: string;
  };
  message: string;
}

export interface PaymentIntentResponse {
  payment: Payment;
  message: string;
}

export const residentService = {
  requestCheckout: async (requestedDate: string): Promise<CheckoutRequestResponse> => {
    const response = await api.post<CheckoutRequestResponse>('/api/resident/checkout-request', { requestedDate });
    return response.data;
  },

  createPaymentIntent: async (
    invoiceId: string,
    paymentMethod: ResidentPaymentMethod
  ): Promise<PaymentIntentResponse> => {
    const response = await api.post<PaymentIntentResponse>('/api/resident/payment-intents', {
      invoiceId,
      paymentMethod,
    });
    return response.data;
  },
};
