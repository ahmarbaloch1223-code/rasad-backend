import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type StockMovementDocument = HydratedDocument<StockMovement>;

@Schema({ timestamps: true, collection: 'stock_movements' })
export class StockMovement {
  @Prop({ type: Types.ObjectId, ref: 'Warehouse', required: true })
  warehouseId!: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId!: Types.ObjectId;
  @Prop({ type: String, trim: true }) variantId?: string;
  @Prop({
    type: String,
    enum: ['RECEIVE', 'ADJUST', 'RESERVE', 'RELEASE', 'SALE', 'RETURN'],
    required: true,
  })
  type!: 'RECEIVE' | 'ADJUST' | 'RESERVE' | 'RELEASE' | 'SALE' | 'RETURN';
  @Prop({ type: Number, required: true }) quantity!: number;
  @Prop({ type: String, required: true }) reason!: string;
  @Prop({ type: String, trim: true }) reference?: string;
  @Prop({ type: Types.ObjectId, required: true }) actorId!: Types.ObjectId;
}
export const StockMovementSchema = SchemaFactory.createForClass(StockMovement);
StockMovementSchema.index({ warehouseId: 1, createdAt: -1 });
StockMovementSchema.index({ productId: 1, createdAt: -1 });
