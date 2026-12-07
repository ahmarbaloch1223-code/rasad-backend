import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type PaymentDocument = HydratedDocument<Payment>;

@Schema({ timestamps: true, collection: 'payments' })
export class Payment {
  @Prop({ type: Types.ObjectId, ref: 'RasadOrder', required: true })
  orderId!: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;
  @Prop({ type: String, enum: ['COD'], required: true })
  method!: 'COD';
  @Prop({
    type: String,
    enum: ['MOCK', 'JAZZCASH', 'EASYPAISA', 'CARD'],
    default: 'MOCK',
  })
  provider!: 'MOCK' | 'JAZZCASH' | 'EASYPAISA' | 'CARD';
  @Prop({ type: String, trim: true }) providerReference?: string;
  @Prop({ type: Number, required: true, min: 0 }) amountPaisa!: number;
  @Prop({
    type: String,
    enum: ['PENDING', 'AUTHORIZED', 'PAID', 'FAILED', 'REFUNDED'],
    default: 'PENDING',
  })
  status!: 'PENDING' | 'AUTHORIZED' | 'PAID' | 'FAILED' | 'REFUNDED';
  @Prop({ type: Object }) metadata?: Record<string, unknown>;
}
export const PaymentSchema = SchemaFactory.createForClass(Payment);
PaymentSchema.index({ orderId: 1 });
PaymentSchema.index({ providerReference: 1 }, { unique: true, sparse: true });
