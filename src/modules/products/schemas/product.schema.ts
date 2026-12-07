import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type ProductDocument = HydratedDocument<Product>;

@Schema({ _id: false })
export class PackVariant {
  @Prop({ type: String, required: true }) id!: string;
  @Prop({ type: String, required: true }) label!: string;
  @Prop({ type: Number, required: true, min: 1 }) multiplier!: number;
  @Prop({ type: Number, required: true, min: 0 }) pricePaisa!: number;
}

@Schema({ _id: false })
export class BulkTier {
  @Prop({ type: Number, required: true, min: 1 }) minimum!: number;
  @Prop({ type: Number, required: true, min: 0 }) pricePerUnitPaisa!: number;
}

@Schema({ timestamps: true, collection: 'products' })
export class Product {
  @Prop({ type: String, required: true, trim: true }) name!: string;
  @Prop({
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  })
  slug!: string;
  @Prop({ type: String, required: true, unique: true, trim: true })
  sku!: string;
  @Prop({ type: String, trim: true }) barcode?: string;
  @Prop({ type: Types.ObjectId, ref: 'Brand', required: true })
  brandId!: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Category', required: true })
  categoryId!: Types.ObjectId;
  @Prop({ type: String, default: 'pack' }) unit!: string;
  @Prop({ type: Number, required: true, min: 0 }) pricePaisa!: number;
  @Prop({ type: Number, required: true, min: 0 }) mrpPaisa!: number;
  @Prop({ type: Number, required: true, min: 0 }) costPricePaisa!: number;
  @Prop({ type: Number, default: 0 }) taxPercent!: number;
  @Prop({ type: String, default: [] }) images!: string[];
  @Prop({ type: () => [PackVariant], default: [] }) variants!: PackVariant[];
  @Prop({ type: () => [BulkTier], default: [] }) bulkTiers!: BulkTier[];
  @Prop({
    type: String,
    enum: ['ACTIVE', 'DRAFT', 'ARCHIVED'],
    default: 'DRAFT',
  })
  status!: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
}
export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({ brandId: 1, status: 1 });
ProductSchema.index({ categoryId: 1, status: 1 });
ProductSchema.index({ name: 'text', sku: 'text', barcode: 'text' });
