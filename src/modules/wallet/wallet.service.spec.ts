import { describe, expect, it } from 'vitest';
import { WalletService } from './wallet.service.js';

describe('WalletService', () => {
  it('rejects negative purchase balances', async () => {
    const user = { walletBalancePaisa: 100, save: async () => user };
    const ledger = {
      findOne: async () => null,
      create: async () => ({ idempotencyKey: 'purchase-1' }),
    };
    const service = new WalletService(
      { findById: async () => user } as never,
      ledger as never,
    );

    await expect(
      service.post('507f1f77bcf86cd799439011', 'PURCHASE', 500, 'purchase-1'),
    ).rejects.toMatchObject({ status: 409 });
  });

  it('updates balance for top-ups', async () => {
    const user = { walletBalancePaisa: 100, save: async () => user };
    const ledger = {
      findOne: async () => null,
      create: async (value: Record<string, unknown>) => value,
    };
    const service = new WalletService(
      { findById: async () => user } as never,
      ledger as never,
    );

    const entry = await service.post(
      '507f1f77bcf86cd799439011',
      'TOP_UP',
      500,
      'topup-1',
    );
    expect(entry).toMatchObject({
      balanceAfterPaisa: 600,
      idempotencyKey: 'topup-1',
    });
  });
});
