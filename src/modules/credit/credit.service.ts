import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  CreditLimit,
  CreditLimitDocument,
  CreditLedger,
  CreditLedgerDocument,
} from './schemas/credit.schema.js';

@Injectable()
export class CreditService {
  constructor(
    @InjectModel(CreditLimit.name)
    private readonly limits: Model<CreditLimitDocument>,
    @InjectModel(CreditLedger.name)
    private readonly ledger: Model<CreditLedgerDocument>,
  ) {}

  async setLimit(
    userId: string,
    limitPaisa: number,
  ): Promise<CreditLimitDocument> {
    if (!Number.isInteger(limitPaisa) || limitPaisa < 0)
      throw new BadRequestException(
        'Credit limit must be non-negative integer paisa',
      );
    return this.limits.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { $set: { limitPaisa, availablePaisa: limitPaisa } },
      { new: true, upsert: true },
    );
  }

  async postPurchase(
    userId: string,
    amountPaisa: number,
    idempotencyKey: string,
    dueDate?: Date,
  ): Promise<CreditLedgerDocument> {
    if (!Number.isInteger(amountPaisa) || amountPaisa <= 0)
      throw new BadRequestException('Amount must be positive integer paisa');
    const existing = await this.ledger.findOne({ idempotencyKey });
    if (existing) return existing;
    const limit = await this.limits.findOne({
      userId: new Types.ObjectId(userId),
    });
    if (!limit) throw new BadRequestException('No credit limit configured');
    if (limit.availablePaisa < amountPaisa)
      throw new ConflictException('Credit limit exceeded');

    limit.availablePaisa -= amountPaisa;
    await limit.save();
    return this.ledger.create({
      userId: new Types.ObjectId(userId),
      type: 'PURCHASE',
      amountPaisa,
      dueDate,
      status: 'OPEN',
      idempotencyKey,
    });
  }

  async repay(
    userId: string,
    amountPaisa: number,
    idempotencyKey: string,
  ): Promise<CreditLedgerDocument> {
    if (!Number.isInteger(amountPaisa) || amountPaisa <= 0)
      throw new BadRequestException('Amount must be positive integer paisa');
    const existing = await this.ledger.findOne({ idempotencyKey });
    if (existing) return existing;
    const limit = await this.limits.findOne({
      userId: new Types.ObjectId(userId),
    });
    if (!limit) throw new BadRequestException('No credit limit configured');
    limit.availablePaisa = Math.min(
      limit.limitPaisa,
      limit.availablePaisa + amountPaisa,
    );
    await limit.save();
    return this.ledger.create({
      userId: new Types.ObjectId(userId),
      type: 'REPAYMENT',
      amountPaisa,
      status: 'PAID',
      idempotencyKey,
    });
  }

  ledgerFor(userId: string) {
    return this.ledger
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .lean();
  }

  async summary(userId: string) {
    const limit = await this.limits
      .findOne({ userId: new Types.ObjectId(userId) })
      .lean();
    return {
      limitPaisa: limit?.limitPaisa ?? 0,
      availablePaisa: limit?.availablePaisa ?? 0,
      ledger: await this.ledgerFor(userId),
    };
  }
}
