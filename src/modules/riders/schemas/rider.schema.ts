import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type RiderDocument = HydratedDocument<Rider>;

@Schema({ timestamps: true, collection: 'riders' })
export class Rider {
  @Prop({ type: String, required: true, trim: true }) name!: string;
  @Prop({ type: String, required: true, unique: true, trim: true })
  phone!: string;
  @Prop({ type: String, trim: true }) zoneId?: string;
  @Prop({
    type: String,
    enum: ['ACTIVE', 'INACTIVE', 'BLOCKED'],
    default: 'ACTIVE',
  })
  status!: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
  @Prop({ type: Types.ObjectId, ref: 'Staff' }) staffId?: Types.ObjectId;
}
export const RiderSchema = SchemaFactory.createForClass(Rider);
RiderSchema.index({ status: 1, zoneId: 1 });
