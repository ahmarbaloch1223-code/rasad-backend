import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type DeliveryDocument = HydratedDocument<Delivery>;

@Schema({ timestamps: true, collection: 'deliveries' })
export class Delivery {
  @Prop({
    type: Types.ObjectId,
    ref: 'RasadOrder',
    required: true,
    unique: true,
  })
  orderId!: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Rider' }) riderId?: Types.ObjectId;
  @Prop({ type: String, trim: true }) zoneId?: string;
  @Prop({
    type: String,
    enum: [
      'ASSIGNED',
      'PICKED_UP',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'FAILED',
      'RETURNED',
    ],
    default: 'ASSIGNED',
  })
  status!:
    | 'ASSIGNED'
    | 'PICKED_UP'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'FAILED'
    | 'RETURNED';
  @Prop({ type: String }) proofImageUrl?: string;
  @Prop({ type: String, trim: true }) otp?: string;
  @Prop({ type: Number, default: 0 }) codCollectedPaisa!: number;
}
export const DeliverySchema = SchemaFactory.createForClass(Delivery);
DeliverySchema.index({ riderId: 1, status: 1 });
