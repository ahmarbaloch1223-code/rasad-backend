import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true, collection: 'categories' })
export class Category {
  @Prop({ type: String, required: true, trim: true }) name!: string;
  @Prop({
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  })
  slug!: string;
  @Prop({ type: Types.ObjectId, ref: 'Category', default: null })
  parentId?: Types.ObjectId;
  @Prop({ type: Number, default: 0 }) sortOrder!: number;
  @Prop({ type: String, enum: ['ACTIVE', 'ARCHIVED'], default: 'ACTIVE' })
  status!: 'ACTIVE' | 'ARCHIVED';
  @Prop({ type: String, trim: true }) tone?: string;
}
export const CategorySchema = SchemaFactory.createForClass(Category);
CategorySchema.index({ parentId: 1, sortOrder: 1 });
CategorySchema.index({ name: 'text' });
