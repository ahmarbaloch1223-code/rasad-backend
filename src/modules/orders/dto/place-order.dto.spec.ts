import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';

import { PlaceOrderDto } from './place-order.dto.js';

describe('PlaceOrderDto', () => {
  it('requires a valid address snapshot and idempotency key', async () => {
    const dto = plainToInstance(PlaceOrderDto, {
      addressSnapshot: {
        name: 'Shop Owner',
        phone: '+923001234567',
        line1: 'Shop 1, Main Road',
        city: 'Lahore',
      },
      paymentMethod: 'COD',
      idempotencyKey: 'mobile-checkout-123456789',
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects invalid phone, payment method, and key values', async () => {
    const dto = plainToInstance(PlaceOrderDto, {
      addressSnapshot: {
        name: 'Shop',
        phone: '03001234567',
        line1: 'Shop 1',
        city: 'Lahore',
      },
      paymentMethod: 'CASH',
      idempotencyKey: 'short',
    });

    expect(await validate(dto)).not.toHaveLength(0);
  });

  it.each(['WALLET', 'CARD'])('rejects unsupported %s checkout payments', async (paymentMethod) => {
    const dto = plainToInstance(PlaceOrderDto, {
      addressSnapshot: {
        name: 'Shop Owner',
        phone: '+923001234567',
        line1: 'Shop 1, Main Road',
        city: 'Lahore',
      },
      paymentMethod,
      idempotencyKey: 'mobile-checkout-123456789',
    });

    expect(await validate(dto)).not.toHaveLength(0);
  });
});
