import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type BannerDocument = HydratedDocument<Banner>;

@Schema({ timestamps: true, collection: 'banners' })
export class Banner {
  @Prop({ type: String, required: true, trim: true }) title!: string;
  @Prop({ type: String, required: true }) imageUrl!: string;
  @Prop({ type: String, trim: true }) placement?: string;
  @Prop({ type: Number, default: 0 }) sortOrder!: number;
  @Prop({ type: Object }) schedule?: {
    startsAt: Date;
    endsAt: Date;
  };
  @Prop({ type: Object, default: {} }) targeting!: Record<string, unknown>;
  @Prop({
    type: String,
    enum: ['ACTIVE', 'SCHEDULED', 'DRAFT', 'ARCHIVED'],
    default: 'DRAFT',
  })
  status!: 'ACTIVE' | 'SCHEDULED' | 'DRAFT' | 'ARCHIVED';
}
export const BannerSchema = SchemaFactory.createForClass(Banner);
BannerSchema.index({ placement: 1, status: 1, sortOrder: 1 });
