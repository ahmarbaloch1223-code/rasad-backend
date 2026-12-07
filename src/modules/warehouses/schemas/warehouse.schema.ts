import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type WarehouseDocument = HydratedDocument<Warehouse>;

@Schema({ timestamps: true, collection: 'warehouses' })
export class Warehouse {
  @Prop({ type: String, required: true, trim: true }) name!: string;
  @Prop({ type: String, required: true, trim: true }) city!: string;
  @Prop({ type: String, trim: true }) address?: string;
  @Prop({ type: String, enum: ['ACTIVE', 'ARCHIVED'], default: 'ACTIVE' })
  status!: 'ACTIVE' | 'ARCHIVED';
}
export const WarehouseSchema = SchemaFactory.createForClass(Warehouse);
WarehouseSchema.index({ city: 1, status: 1 });
