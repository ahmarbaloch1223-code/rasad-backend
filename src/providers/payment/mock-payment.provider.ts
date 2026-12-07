import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  PaymentInitiation,
  PaymentProvider,
} from './payment-provider.interface.js';

@Injectable()
export class MockPaymentProvider implements PaymentProvider {
  async initiate(
    orderId: string,
    amountPaisa: number,
    _method: 'CARD' | 'JAZZCASH' | 'EASYPAISA',
  ): Promise<PaymentInitiation> {
    return {
      providerReference: `mock_${randomUUID()}`,
      status: 'PENDING',
      redirectUrl: `/mock-pay/${orderId}/${amountPaisa}`,
    };
  }
  async verify(providerReference: string): Promise<PaymentInitiation> {
    return { providerReference, status: 'PAID' };
  }
  async refund(
    providerReference: string,
    amountPaisa: number,
  ): Promise<PaymentInitiation> {
    if (amountPaisa < 0) throw new Error('Refund amount cannot be negative');
    return { providerReference, status: 'REFUNDED' };
  }
}
