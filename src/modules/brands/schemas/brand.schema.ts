import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type BrandDocument = HydratedDocument<Brand>;

@Schema({ timestamps: true, collection: 'brands' })
export class Brand {
  @Prop({ type: String, required: true, trim: true }) name!: string;
  @Prop({
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  })
  slug!: string;
  @Prop({ type: String, enum: ['ACTIVE', 'ARCHIVED'], default: 'ACTIVE' })
  status!: 'ACTIVE' | 'ARCHIVED';
}
export const BrandSchema = SchemaFactory.createForClass(Brand);
