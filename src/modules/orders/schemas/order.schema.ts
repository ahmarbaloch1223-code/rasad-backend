import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type OrderDocument = HydratedDocument<RasadOrder>;

@Schema({ _id: false })
export class OrderItem {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId!: Types.ObjectId;
  @Prop({ type: String, required: true }) productName!: string;
  @Prop({ type: String, trim: true }) variantId?: string;
  @Prop({ type: Number, required: true, min: 1 }) quantity!: number;
  @Prop({ type: Number, required: true, min: 0 }) unitPricePaisa!: number;
  @Prop({ type: Number, required: true, min: 0 }) taxPaisa!: number;
  @Prop({ type: String, trim: true }) inventoryVariantId?: string;
  @Prop({ type: Number, min: 1 }) inventoryQuantity?: number;
}

@Schema({ timestamps: true, collection: 'orders' })
export class RasadOrder {
  @Prop({ type: String, required: true, unique: true }) number!: string;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Address' }) addressId?: Types.ObjectId;
  @Prop({ type: Object, required: true }) addressSnapshot!: Record<
    string,
    unknown
  >;
  @Prop({ type: () => [OrderItem], default: [] }) items!: OrderItem[];
  @Prop({
    type: String,
    enum: [
      'NEW',
      'CONFIRMED',
      'PACKING',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'CANCELLED',
      'RETURNED',
    ],
    default: 'NEW',
    index: true,
  })
  status!:
    | 'NEW'
    | 'CONFIRMED'
    | 'PACKING'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'RETURNED';
  @Prop({ type: Number, required: true, min: 0 }) subtotalPaisa!: number;
  @Prop({ type: Number, default: 0 }) discountPaisa!: number;
  @Prop({ type: Number, default: 0 }) deliveryPaisa!: number;
  @Prop({ type: Number, default: 0 }) taxPaisa!: number;
  @Prop({ type: Number, required: true, min: 0 }) totalPaisa!: number;
  @Prop({ type: String, enum: ['COD'], required: true })
  paymentMethod!: 'COD';
  @Prop({ type: String, required: true, unique: true }) idempotencyKey!: string;
  @Prop({ type: Types.ObjectId, ref: 'Rider' }) riderId?: Types.ObjectId;
  @Prop({ type: String, trim: true }) promoCode?: string;
  @Prop({ type: String, trim: true }) eta?: string;
}
export const OrderSchema = SchemaFactory.createForClass(RasadOrder);
OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });

@Schema({ timestamps: true, collection: 'order_timelines' })
export class OrderTimeline {
  @Prop({ type: Types.ObjectId, ref: 'RasadOrder', required: true })
  orderId!: Types.ObjectId;
  @Prop({
    type: String,
    enum: [
      'NEW',
      'CONFIRMED',
      'PACKING',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'CANCELLED',
      'RETURNED',
    ],
    required: true,
  })
  status!:
    | 'NEW'
    | 'CONFIRMED'
    | 'PACKING'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'RETURNED';
  @Prop({ type: String, enum: ['APP', 'ADMIN', 'SYSTEM'], required: true })
  actorType!: 'APP' | 'ADMIN' | 'SYSTEM';
  @Prop({ type: Types.ObjectId }) actorId?: Types.ObjectId;
  @Prop({ type: String, trim: true }) note?: string;
}
export const OrderTimelineSchema = SchemaFactory.createForClass(OrderTimeline);
OrderTimelineSchema.index({ orderId: 1, createdAt: 1 });
