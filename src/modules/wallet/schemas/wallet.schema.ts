import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type WalletLedgerDocument = HydratedDocument<WalletLedger>;

@Schema({ timestamps: true, collection: 'wallet_ledgers' })
export class WalletLedger {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;
  @Prop({
    type: String,
    enum: ['TOP_UP', 'PURCHASE', 'REFUND', 'REWARD', 'ADJUSTMENT'],
    required: true,
  })
  type!: 'TOP_UP' | 'PURCHASE' | 'REFUND' | 'REWARD' | 'ADJUSTMENT';
  @Prop({ type: Number, required: true }) amountPaisa!: number;
  @Prop({ type: Number, required: true }) balanceAfterPaisa!: number;
  @Prop({ type: String, trim: true }) reference?: string;
  @Prop({ type: String, required: true, unique: true }) idempotencyKey!: string;
}
export const WalletLedgerSchema = SchemaFactory.createForClass(WalletLedger);
WalletLedgerSchema.index({ userId: 1, createdAt: -1 });
