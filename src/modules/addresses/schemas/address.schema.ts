import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AddressDocument = HydratedDocument<CustomerAddress>;

@Schema({ timestamps: true, collection: 'customer_addresses' })
export class CustomerAddress {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, required: true, trim: true, maxlength: 60 })
  label!: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 120 })
  name!: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 14 })
  phone!: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 240 })
  line1!: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 100 })
  city!: string;

  @Prop({ type: Boolean, default: false })
  isDefault!: boolean;
}

export const CustomerAddressSchema = SchemaFactory.createForClass(CustomerAddress);
CustomerAddressSchema.index({ userId: 1, isDefault: -1, createdAt: -1 });
