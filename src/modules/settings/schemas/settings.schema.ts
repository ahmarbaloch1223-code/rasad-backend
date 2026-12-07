import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type SettingsDocument = HydratedDocument<RasadSettings>;

@Schema({ timestamps: true, collection: 'settings' })
export class RasadSettings {
  @Prop({ type: String, required: true, unique: true, default: 'business' })
  key!: string;
  @Prop({ type: Object, required: true, default: {} }) value!: Record<
    string,
    unknown
  >;
}
export const SettingsSchema = SchemaFactory.createForClass(RasadSettings);
