import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PasswordResetDocument = HydratedDocument<PasswordReset>;

@Schema({ timestamps: true, collection: 'password_resets' })
export class PasswordReset {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  staffId!: Types.ObjectId;
  @Prop({ type: String, required: true, unique: true }) tokenHash!: string;
  @Prop({ type: Date, required: true, expires: 0 }) expiresAt!: Date;
  @Prop({ type: Date }) usedAt?: Date;
}
export const PasswordResetSchema = SchemaFactory.createForClass(PasswordReset);
