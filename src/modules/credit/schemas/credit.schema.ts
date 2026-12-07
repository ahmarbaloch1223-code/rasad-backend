import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type CreditLimitDocument = HydratedDocument<CreditLimit>;
export type CreditLedgerDocument = HydratedDocument<CreditLedger>;

@Schema({ timestamps: true, collection: 'credit_limits' })
export class CreditLimit {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  userId!: Types.ObjectId;
  @Prop({ type: Number, required: true, min: 0 }) limitPaisa!: number;
  @Prop({ type: Number, required: true, min: 0 }) availablePaisa!: number;
}
export const CreditLimitSchema = SchemaFactory.createForClass(CreditLimit);

@Schema({ timestamps: true, collection: 'credit_ledgers' })
export class CreditLedger {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;
  @Prop({
    type: String,
    enum: ['PURCHASE', 'REPAYMENT', 'ADJUSTMENT'],
    required: true,
  })
  type!: 'PURCHASE' | 'REPAYMENT' | 'ADJUSTMENT';
  @Prop({ type: Number, required: true }) amountPaisa!: number;
  @Prop({ type: Date }) dueDate?: Date;
  @Prop({ type: String, enum: ['OPEN', 'PAID', 'OVERDUE'], default: 'OPEN' })
  status!: 'OPEN' | 'PAID' | 'OVERDUE';
  @Prop({ type: String, trim: true }) reference?: string;
  @Prop({ type: String, required: true, unique: true }) idempotencyKey!: string;
}
export const CreditLedgerSchema = SchemaFactory.createForClass(CreditLedger);
CreditLedgerSchema.index({ userId: 1, dueDate: 1 });
CreditLedgerSchema.index({ status: 1, dueDate: 1 });
