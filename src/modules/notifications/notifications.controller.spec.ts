import { Types } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';

import { AppNotificationsController } from './notifications.controller.js';

describe('AppNotificationsController.read', () => {
  it('scopes read updates to the authenticated user', async () => {
    const userId = new Types.ObjectId().toString();
    const notificationId = new Types.ObjectId().toString();
    const notification = { _id: notificationId };
    const orFail = vi.fn().mockResolvedValue(notification);
    const findOneAndUpdate = vi.fn().mockReturnValue({ orFail });
    const controller = new AppNotificationsController({
      findOneAndUpdate,
    } as never);

    await expect(
      controller.read(notificationId, { sub: userId } as never),
    ).resolves.toBe(notification);
    expect(findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: notificationId,
        userId: new Types.ObjectId(userId),
      },
      { readAt: expect.any(Date) },
      { new: true },
    );
  });

  it('returns not found when the notification does not belong to the customer', async () => {
    const notFound = new Error('Notification not found');
    const orFail = vi.fn().mockRejectedValue(notFound);
    const controller = new AppNotificationsController({
      findOneAndUpdate: vi.fn().mockReturnValue({ orFail }),
    } as never);

    await expect(
      controller.read(new Types.ObjectId().toString(), {
        sub: new Types.ObjectId().toString(),
      } as never),
    ).rejects.toBe(notFound);
  });
});
