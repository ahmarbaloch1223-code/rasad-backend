export interface PaymentInitiation {
  providerReference: string;
  status: 'PENDING' | 'AUTHORIZED' | 'PAID' | 'FAILED' | 'REFUNDED';
  redirectUrl?: string;
}

export interface PaymentProvider {
  initiate(
    orderId: string,
    amountPaisa: number,
    method: 'CARD' | 'JAZZCASH' | 'EASYPAISA',
  ): Promise<PaymentInitiation>;
  verify(providerReference: string): Promise<PaymentInitiation>;
  refund(
    providerReference: string,
    amountPaisa: number,
  ): Promise<PaymentInitiation>;
}
