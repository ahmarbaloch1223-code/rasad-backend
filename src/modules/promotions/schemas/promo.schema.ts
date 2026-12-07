import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type PromoCodeDocument = HydratedDocument<PromoCode>;

@Schema({ timestamps: true, collection: 'promo_codes' })
export class PromoCode {
  @Prop({
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  })
  code!: string;
  @Prop({
    type: String,
    enum: ['PERCENT', 'FIXED', 'FREE_DELIVERY'],
    required: true,
  })
  type!: 'PERCENT' | 'FIXED' | 'FREE_DELIVERY';
  @Prop({ type: Number, default: 0 }) value!: number;
  @Prop({ type: Number, default: 0 }) minimumOrderPaisa!: number;
  @Prop({ type: Number, default: 0 }) usageLimit!: number;
  @Prop({ type: Number, default: 0 }) perUserLimit!: number;
  @Prop({ type: Number, default: 0 }) usageCount!: number;
  @Prop({ type: Date, required: true }) startsAt!: Date;
  @Prop({ type: Date, required: true }) endsAt!: Date;
  @Prop({
    type: String,
    enum: ['ACTIVE', 'SCHEDULED', 'DRAFT', 'ARCHIVED'],
    default: 'DRAFT',
  })
  status!: 'ACTIVE' | 'SCHEDULED' | 'DRAFT' | 'ARCHIVED';
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Category' }], default: [] })
  categoryIds!: Types.ObjectId[];
}
export const PromoCodeSchema = SchemaFactory.createForClass(PromoCode);
PromoCodeSchema.index({ status: 1, startsAt: 1, endsAt: 1 });
