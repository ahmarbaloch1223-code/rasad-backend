import { Types } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';

import { AddressesService } from './addresses.service.js';

describe('AddressesService', () => {
  it('scopes address listing to the requesting user and orders the default first', () => {
    const lean = vi.fn();
    const sort = vi.fn().mockReturnValue({ lean });
    const find = vi.fn().mockReturnValue({ sort });
    const service = new AddressesService({ find } as never);
    const userId = new Types.ObjectId().toString();

    service.list(userId);

    expect(find).toHaveBeenCalledWith({ userId: new Types.ObjectId(userId) });
    expect(sort).toHaveBeenCalledWith({ isDefault: -1, createdAt: -1 });
  });

  it('checks ownership before changing default status', async () => {
    const owner = new Types.ObjectId();
    const id = new Types.ObjectId().toString();
    const updateMany = vi.fn();
    const findOne = vi.fn().mockResolvedValue(null);
    const service = new AddressesService({
      findOne,
      updateMany,
    } as never);

    await expect(
      service.update(owner.toString(), id, {
        label: 'Shop',
        name: 'Owner',
        phone: '+923001234567',
        line1: 'Shop 1, Main Road',
        city: 'Lahore',
        isDefault: true,
      }),
    ).rejects.toMatchObject({ status: 404 });
    expect(updateMany).not.toHaveBeenCalled();
  });

  it('promotes another owned address when the default is removed', async () => {
    const owner = new Types.ObjectId();
    const addressId = new Types.ObjectId().toString();
    const nextAddress = {
      isDefault: false,
      save: vi.fn().mockResolvedValue(undefined),
    };
    const existing = { isDefault: true };
    const findOne = vi
      .fn()
      .mockResolvedValueOnce(existing)
      .mockReturnValueOnce({
        sort: vi.fn().mockResolvedValue(nextAddress),
      });
    const updated = { id: addressId };
    const findOneAndUpdate = vi.fn().mockResolvedValue(updated);
    const service = new AddressesService({
      findOne,
      findOneAndUpdate,
    } as never);

    await expect(
      service.update(owner.toString(), addressId, {
        label: 'Shop',
        name: 'Owner',
        phone: '+923001234567',
        line1: 'Shop 1, Main Road',
        city: 'Lahore',
        isDefault: false,
      }),
    ).resolves.toBe(updated);

    expect(nextAddress.isDefault).toBe(true);
    expect(nextAddress.save).toHaveBeenCalled();
  });
});
