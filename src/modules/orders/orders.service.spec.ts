import { Types, type Model } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';

import type { CartDocument } from '../cart/schemas/cart.schema.js';
import type { InventoryDocument } from '../inventory/schemas/inventory.schema.js';
import type { ProductDocument } from '../products/schemas/product.schema.js';
import type { OrderDocument } from './schemas/order.schema.js';
import { OrdersService } from './orders.service.js';

describe('OrdersService.place', () => {
  it('charges variant pack price and reserves the matching base-unit quantity', async () => {
    const userId = new Types.ObjectId().toString();
    const productId = new Types.ObjectId();
    const inventory = {
      onHand: 24,
      reserved: 0,
      save: vi.fn().mockResolvedValue(undefined),
    };
    const cart = {
      _id: new Types.ObjectId(),
      items: [{ productId, variantId: 'carton', quantity: 2 }],
    };
    const product = {
      _id: productId,
      name: 'Tea',
      status: 'ACTIVE',
      pricePaisa: 25000,
      taxPercent: 0,
      variants: [{ id: 'carton', multiplier: 12, pricePaisa: 270000 }],
    };
    const order = { _id: new Types.ObjectId(), items: [] };
    const session = {
      withTransaction: vi.fn(async (callback: () => Promise<void>) => callback()),
      endSession: vi.fn().mockResolvedValue(undefined),
    };
    const connection = { startSession: vi.fn().mockResolvedValue(session) };
    const orders = {
      findOne: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue([order]),
    };
    const carts = {
      findOne: vi.fn().mockReturnValue({
        session: vi.fn().mockResolvedValue(cart),
      }),
      updateOne: vi.fn().mockResolvedValue({ modifiedCount: 1 }),
    };
    const products = {
      findById: vi.fn().mockReturnValue({
        session: vi.fn().mockResolvedValue(product),
      }),
    };
    const inventories = {
      findOne: vi.fn(({ variantId }: { variantId: string }) => ({
        session: vi.fn().mockResolvedValue(variantId === 'single' ? inventory : null),
      })),
    };
    const timelines = { create: vi.fn().mockResolvedValue([]) };
    const service = new OrdersService(
      connection as never,
      orders as unknown as Model<OrderDocument>,
      timelines as never,
      carts as unknown as Model<CartDocument>,
      products as unknown as Model<ProductDocument>,
      inventories as unknown as Model<InventoryDocument>,
      undefined as never,
    );

    await service.place(userId, {
      addressSnapshot: {
        name: 'Shop Owner',
        phone: '+923001234567',
        line1: 'Shop 1, Main Road',
        city: 'Lahore',
      },
      paymentMethod: 'COD',
      idempotencyKey: 'checkout-test-key-123456',
    });

    const createdOrder = orders.create.mock.calls[0]?.[0][0] as {
      subtotalPaisa: number;
      deliveryPaisa: number;
      totalPaisa: number;
      items: { unitPricePaisa: number; quantity: number; inventoryQuantity: number }[];
    };
    expect(createdOrder.subtotalPaisa).toBe(540000);
    expect(createdOrder.deliveryPaisa).toBe(0);
    expect(createdOrder.totalPaisa).toBe(540000);
    expect(createdOrder.items[0]).toMatchObject({
      unitPricePaisa: 270000,
      quantity: 2,
      inventoryQuantity: 24,
    });
    expect(inventory.reserved).toBe(24);
  });

  it('applies a percentage promo before tax and increments usage in the order transaction', async () => {
    const userId = new Types.ObjectId().toString();
    const productId = new Types.ObjectId();
    const categoryId = new Types.ObjectId();
    const inventory = {
      onHand: 5,
      reserved: 0,
      save: vi.fn().mockResolvedValue(undefined),
    };
    const cart = {
      _id: new Types.ObjectId(),
      items: [{ productId, variantId: 'single', quantity: 1 }],
    };
    const product = {
      _id: productId,
      categoryId,
      name: 'Tea',
      status: 'ACTIVE',
      pricePaisa: 10000,
      taxPercent: 10,
      variants: [],
    };
    const promo = {
      _id: new Types.ObjectId(),
      code: 'SAVE10',
      status: 'ACTIVE',
      type: 'PERCENT',
      value: 10,
      minimumOrderPaisa: 0,
      usageLimit: 5,
      perUserLimit: 1,
      usageCount: 0,
      categoryIds: [],
    };
    const order = { _id: new Types.ObjectId(), items: [] };
    const session = {
      withTransaction: vi.fn(async (callback: () => Promise<void>) => callback()),
      endSession: vi.fn().mockResolvedValue(undefined),
    };
    const connection = { startSession: vi.fn().mockResolvedValue(session) };
    const orders = {
      findOne: vi.fn().mockResolvedValue(null),
      countDocuments: vi.fn().mockReturnValue({
        session: vi.fn().mockResolvedValue(0),
      }),
      create: vi.fn().mockResolvedValue([order]),
    };
    const carts = {
      findOne: vi.fn().mockReturnValue({
        session: vi.fn().mockResolvedValue(cart),
      }),
      updateOne: vi.fn().mockResolvedValue({ modifiedCount: 1 }),
    };
    const products = {
      findById: vi.fn().mockReturnValue({
        session: vi.fn().mockResolvedValue(product),
      }),
    };
    const inventories = {
      findOne: vi.fn().mockReturnValue({
        session: vi.fn().mockResolvedValue(inventory),
      }),
    };
    const timelines = { create: vi.fn().mockResolvedValue([]) };
    const promotions = {
      findOne: vi.fn().mockReturnValue({
        session: vi.fn().mockResolvedValue(promo),
      }),
      updateOne: vi.fn().mockResolvedValue({ modifiedCount: 1 }),
    };
    const service = new OrdersService(
      connection as never,
      orders as never,
      timelines as never,
      carts as never,
      products as never,
      inventories as never,
      promotions as never,
    );

    await service.place(userId, {
      addressSnapshot: {
        name: 'Shop Owner',
        phone: '+923001234567',
        line1: 'Shop 1, Main Road',
        city: 'Lahore',
      },
      paymentMethod: 'COD',
      idempotencyKey: 'checkout-promo-key-123456',
      promoCode: ' save10 ',
    });

    const orderInput = orders.create.mock.calls[0]?.[0][0] as {
      promoCode: string;
      subtotalPaisa: number;
      discountPaisa: number;
      taxPaisa: number;
      deliveryPaisa: number;
      totalPaisa: number;
      items: { taxPaisa: number; categoryId?: Types.ObjectId; taxPercent?: number }[];
    };
    expect(orderInput).toMatchObject({
      promoCode: 'SAVE10',
      subtotalPaisa: 10000,
      discountPaisa: 1000,
      taxPaisa: 900,
      deliveryPaisa: 35000,
      totalPaisa: 44900,
    });
    expect(orderInput.items[0]?.taxPaisa).toBe(900);
    expect(orderInput.items[0]).not.toHaveProperty('categoryId');
    expect(orderInput.items[0]).not.toHaveProperty('taxPercent');
    expect(orders.countDocuments).toHaveBeenCalledWith({
      userId: new Types.ObjectId(userId),
      promoCode: 'SAVE10',
    });
    expect(promotions.updateOne).toHaveBeenCalledWith(
      { _id: promo._id, usageCount: { $lt: 5 } },
      { $inc: { usageCount: 1 } },
      { session },
    );
  });
});

describe('OrdersService.timelineForUser', () => {
  it('only reads the timeline after finding the order for the requesting user', async () => {
    const userId = new Types.ObjectId().toString();
    const orderId = new Types.ObjectId().toString();
    const events = [{ status: 'NEW' }];
    const timelines = {
      find: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue(events),
        }),
      }),
    };
    const orders = {
      findOne: vi.fn().mockResolvedValue({ _id: new Types.ObjectId(orderId) }),
    };
    const service = new OrdersService(
      undefined as never,
      orders as never,
      timelines as never,
      undefined as never,
      undefined as never,
      undefined as never,
      undefined as never,
    );

    await expect(service.timelineForUser(userId, orderId)).resolves.toBe(events);
    expect(orders.findOne).toHaveBeenCalledWith({
      _id: orderId,
      userId: new Types.ObjectId(userId),
    });
    expect(timelines.find).toHaveBeenCalledWith({
      orderId: new Types.ObjectId(orderId),
    });
  });

  it('does not query timeline events for an order the user does not own', async () => {
    const timelines = { find: vi.fn() };
    const orders = { findOne: vi.fn().mockResolvedValue(null) };
    const service = new OrdersService(
      undefined as never,
      orders as never,
      timelines as never,
      undefined as never,
      undefined as never,
      undefined as never,
      undefined as never,
    );

    await expect(
      service.timelineForUser(new Types.ObjectId().toString(), new Types.ObjectId().toString()),
    ).rejects.toThrow('Order not found');
    expect(timelines.find).not.toHaveBeenCalled();
  });
});
