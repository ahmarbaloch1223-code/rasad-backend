import { Types } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';

import { AppSupportController } from './support.controller.js';

describe('AppSupportController', () => {
  it('creates a trimmed ticket with the authenticated customer as owner', async () => {
    const userId = new Types.ObjectId().toString();
    const ticket = { _id: new Types.ObjectId() };
    const create = vi.fn().mockResolvedValue(ticket);
    const controller = new AppSupportController({ create } as never);

    await expect(
      controller.create(
        { sub: userId } as never,
        { subject: ' Help ', category: ' Order ', message: ' Please help ' },
      ),
    ).resolves.toBe(ticket);
    expect(create).toHaveBeenCalledWith({
      userId: new Types.ObjectId(userId),
      subject: 'Help',
      category: 'Order',
      messages: [
        {
          senderType: 'APP',
          senderId: new Types.ObjectId(userId),
          message: 'Please help',
        },
      ],
    });
  });

  it('does not disclose tickets that are not owned by the customer', async () => {
    const query = { lean: vi.fn().mockResolvedValue(null) };
    const findOne = vi.fn().mockReturnValue(query);
    const controller = new AppSupportController({ findOne } as never);

    await expect(
      controller.get(new Types.ObjectId().toString(), {
        sub: new Types.ObjectId().toString(),
      } as never),
    ).rejects.toMatchObject({ status: 404 });
    expect(findOne).toHaveBeenCalledWith({
      _id: expect.any(String),
      userId: expect.any(Types.ObjectId),
    });
  });

  it('does not reply to a ticket that is not owned by the customer', async () => {
    const findOneAndUpdate = vi.fn().mockResolvedValue(null);
    const controller = new AppSupportController({ findOneAndUpdate } as never);

    await expect(
      controller.reply(
        new Types.ObjectId().toString(),
        { sub: new Types.ObjectId().toString() } as never,
        { message: 'Reply' },
      ),
    ).rejects.toMatchObject({ status: 404 });
    expect(findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ userId: expect.any(Types.ObjectId) }),
      expect.any(Object),
      { new: true },
    );
  });
});
