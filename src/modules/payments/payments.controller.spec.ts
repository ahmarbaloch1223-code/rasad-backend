import { ConflictException, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import { AppPaymentsController } from './payments.controller.js';

function createController(orderResult: unknown, existingPayment: unknown = null) {
  const orders = {
    findOne: vi.fn().mockReturnValue({
      lean: vi.fn().mockResolvedValue(orderResult),
    }),
  };
  const payments = {
    findOne: vi.fn().mockReturnValue({
      lean: vi.fn().mockResolvedValue(existingPayment),
    }),
    create: vi.fn().mockResolvedValue({ method: 'COD', status: 'PENDING' }),
  };
  return {
    controller: new AppPaymentsController(payments as never, orders as never),
    orders,
    payments,
  };
}

describe('AppPaymentsController cash-on-delivery records', () => {
  const userId = new Types.ObjectId().toString();
  const orderId = new Types.ObjectId().toString();
  const order = {
    _id: new Types.ObjectId(orderId),
    userId: new Types.ObjectId(userId),
    paymentMethod: 'COD',
    totalPaisa: 25000,
  };
  const dto = { orderId, amountPaisa: 25000, method: 'COD' as const };

  it('creates a COD record only for the authenticated customer’s order and exact total', async () => {
    const { controller, orders, payments } = createController(order);

    await expect(
      controller.initiate({ sub: userId } as never, dto),
    ).resolves.toEqual({ method: 'COD', status: 'PENDING' });

    expect(orders.findOne).toHaveBeenCalledWith({
      _id: new Types.ObjectId(orderId),
      userId: new Types.ObjectId(userId),
    });
    expect(payments.create).toHaveBeenCalledWith({
      orderId: new Types.ObjectId(orderId),
      userId: new Types.ObjectId(userId),
      method: 'COD',
      provider: 'MOCK',
      amountPaisa: 25000,
      status: 'PENDING',
    });
  });

  it('does not create a payment record for an order the customer does not own', async () => {
    const { controller, payments } = createController(null);

    await expect(
      controller.initiate({ sub: userId } as never, dto),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(payments.create).not.toHaveBeenCalled();
  });

  it('rejects a payment amount that does not match the order total', async () => {
    const { controller, payments } = createController(order);

    await expect(
      controller.initiate(
        { sub: userId } as never,
        { ...dto, amountPaisa: 100 },
      ),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(payments.create).not.toHaveBeenCalled();
  });
});
