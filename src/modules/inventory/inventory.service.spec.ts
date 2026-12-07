import { describe, expect, it } from 'vitest';
import { InventoryService } from './inventory.service.js';

describe('InventoryService', () => {
  it('rejects reserved stock above on-hand stock', async () => {
    const inventory = {
      onHand: 2,
      reserved: 0,
      lowStockThreshold: 0,
      save: async () => inventory,
    };
    const inventories = {
      findOne: async () => inventory,
      create: async () => inventory,
    };
    const movements = { create: async () => ({}) };
    const service = new InventoryService(
      inventories as never,
      movements as never,
    );

    await expect(
      service.move({
        warehouseId: '507f1f77bcf86cd799439011',
        productId: '507f1f77bcf86cd799439012',
        type: 'RESERVE',
        quantity: 3,
        reason: 'Order reservation',
        actorId: '507f1f77bcf86cd799439013',
      }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('allows receive and never creates negative on-hand stock', async () => {
    const inventory = {
      onHand: 5,
      reserved: 0,
      lowStockThreshold: 0,
      save: async () => inventory,
    };
    const service = new InventoryService(
      {
        findOne: async () => inventory,
        create: async () => inventory,
      } as never,
      { create: async () => ({}) } as never,
    );

    await expect(
      service.move({
        warehouseId: '507f1f77bcf86cd799439011',
        productId: '507f1f77bcf86cd799439012',
        type: 'RECEIVE',
        quantity: 10,
        reason: 'Supplier receipt',
        actorId: '507f1f77bcf86cd799439013',
      }),
    ).resolves.toMatchObject({ onHand: 15 });
  });

  it('allows setting on-hand stock to zero when no stock is reserved', async () => {
    const inventory = {
      onHand: 5,
      reserved: 0,
      lowStockThreshold: 0,
      save: async () => inventory,
    };
    const service = new InventoryService(
      {
        findOne: async () => inventory,
        create: async () => inventory,
      } as never,
      { create: async () => ({}) } as never,
    );

    await expect(
      service.move({
        warehouseId: '507f1f77bcf86cd799439011',
        productId: '507f1f77bcf86cd799439012',
        type: 'ADJUST',
        quantity: 0,
        reason: 'Cycle count',
        actorId: '507f1f77bcf86cd799439013',
      }),
    ).resolves.toMatchObject({ onHand: 0 });
  });
});
