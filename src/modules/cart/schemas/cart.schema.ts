import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type CartDocument = HydratedDocument<Cart>;

@Schema({ _id: false })
export class CartItem {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId!: Types.ObjectId;
  @Prop({ type: String, trim: true, default: 'single' }) variantId!: string;
  @Prop({ type: Number, required: true, min: 1 }) quantity!: number;
}

@Schema({ timestamps: true, collection: 'carts' })
export class Cart {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  userId!: Types.ObjectId;
  @Prop({ type: () => [CartItem], default: [] }) items!: CartItem[];
  @Prop({ type: String, trim: true }) promoCode?: string;
}
export const CartSchema = SchemaFactory.createForClass(Cart);
