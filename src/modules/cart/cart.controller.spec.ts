import { NotFoundException } from '@nestjs/common';
import { Types, type Model } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';

import type { CartDocument } from './schemas/cart.schema.js';
import { CartController } from './cart.controller.js';

describe('CartController item ownership', () => {
  it('scopes quantity updates to the authenticated user and matching product variant', async () => {
    const userId = new Types.ObjectId().toString();
    const productId = new Types.ObjectId().toString();
    const carts = { updateOne: vi.fn().mockResolvedValue({ matchedCount: 0 }) };
    const controller = new CartController(carts as unknown as Model<CartDocument>, {} as never);

    await expect(
      controller.update(
        { sub: userId } as never,
        productId,
        'single',
        { quantity: 2 },
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(carts.updateOne).toHaveBeenCalledWith(
      {
        userId: new Types.ObjectId(userId),
        items: {
          $elemMatch: {
            productId: new Types.ObjectId(productId),
            variantId: 'single',
          },
        },
      },
      { $set: { 'items.$.quantity': 2 } },
    );
  });

  it('scopes removal to the authenticated user and matching product variant', async () => {
    const userId = new Types.ObjectId().toString();
    const productId = new Types.ObjectId().toString();
    const carts = { updateOne: vi.fn().mockResolvedValue({ matchedCount: 0 }) };
    const controller = new CartController(carts as unknown as Model<CartDocument>, {} as never);

    await expect(
      controller.remove({ sub: userId } as never, productId, 'carton'),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(carts.updateOne).toHaveBeenCalledWith(
      {
        userId: new Types.ObjectId(userId),
        items: {
          $elemMatch: {
            productId: new Types.ObjectId(productId),
            variantId: 'carton',
          },
        },
      },
      {
        $pull: {
          items: {
            productId: new Types.ObjectId(productId),
            variantId: 'carton',
          },
        },
      },
    );
  });
});
