import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type InventoryDocument = HydratedDocument<Inventory>;

@Schema({ timestamps: true, collection: 'inventories' })
export class Inventory {
  @Prop({ type: Types.ObjectId, ref: 'Warehouse', required: true })
  warehouseId!: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId!: Types.ObjectId;
  @Prop({ type: String, trim: true }) variantId?: string;
  @Prop({ type: Number, required: true, min: 0, default: 0 }) onHand!: number;
  @Prop({ type: Number, required: true, min: 0, default: 0 }) reserved!: number;
  @Prop({ type: Number, required: true, min: 0, default: 0 })
  lowStockThreshold!: number;
  @Prop({ type: String }) batch?: string;
  @Prop({ type: Date }) expiryDate?: Date;
}
export const InventorySchema = SchemaFactory.createForClass(Inventory);
InventorySchema.index(
  { warehouseId: 1, productId: 1, variantId: 1 },
  { unique: true },
);
InventorySchema.index({ productId: 1, warehouseId: 1 });
