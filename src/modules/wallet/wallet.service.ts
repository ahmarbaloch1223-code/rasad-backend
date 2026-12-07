import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import { WalletLedger, WalletLedgerDocument } from './schemas/wallet.schema.js';

@Injectable()
export class WalletService {
  constructor(
    @InjectModel(User.name) private readonly users: Model<UserDocument>,
    @InjectModel(WalletLedger.name)
    private readonly ledger: Model<WalletLedgerDocument>,
  ) {}

  async post(
    userId: string,
    type: WalletLedger['type'],
    amountPaisa: number,
    idempotencyKey: string,
    reference?: string,
  ): Promise<WalletLedgerDocument> {
    if (!Number.isInteger(amountPaisa) || amountPaisa <= 0)
      throw new BadRequestException(
        'Amount must be a positive integer paisa value',
      );
    const existing = await this.ledger.findOne({ idempotencyKey });
    if (existing) return existing;

    const user = await this.users.findById(userId);
    if (!user) throw new BadRequestException('Customer not found');

    const delta = type === 'PURCHASE' ? -amountPaisa : amountPaisa;
    const balanceAfterPaisa = user.walletBalancePaisa + delta;
    if (balanceAfterPaisa < 0)
      throw new ConflictException('Insufficient wallet balance');

    user.walletBalancePaisa = balanceAfterPaisa;
    await user.save();
    try {
      return await this.ledger.create({
        userId: new Types.ObjectId(userId),
        type,
        amountPaisa,
        balanceAfterPaisa,
        reference,
        idempotencyKey,
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        const duplicate = await this.ledger.findOne({ idempotencyKey });
        if (duplicate) return duplicate;
      }
      throw error;
    }
  }

  transactions(userId: string) {
    return this.ledger
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .lean();
  }

  async summary(userId: string) {
    const user = await this.users.findById(userId).lean();
    if (!user) throw new NotFoundException('Customer not found');
    return {
      balancePaisa: user.walletBalancePaisa,
      transactions: await this.transactions(userId),
    };
  }
}
