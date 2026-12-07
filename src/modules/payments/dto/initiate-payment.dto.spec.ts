import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { InitiatePaymentDto } from './initiate-payment.dto.js';

describe('InitiatePaymentDto', () => {
  const validPayment = {
    orderId: '507f1f77bcf86cd799439011',
    amountPaisa: 25000,
    method: 'COD',
  };

  it('accepts a valid cash-on-delivery payment request', async () => {
    const dto = plainToInstance(InitiatePaymentDto, validPayment);

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it.each(['WALLET', 'CARD'])('rejects unsupported %s payment initiation', async (method) => {
    const dto = plainToInstance(InitiatePaymentDto, {
      ...validPayment,
      method,
    });

    expect(await validate(dto)).not.toHaveLength(0);
  });

  it('rejects malformed order ids and non-integer amounts', async () => {
    const dto = plainToInstance(InitiatePaymentDto, {
      ...validPayment,
      orderId: 'not-an-object-id',
      amountPaisa: 3.5,
    });

    expect(await validate(dto)).not.toHaveLength(0);
  });
});
