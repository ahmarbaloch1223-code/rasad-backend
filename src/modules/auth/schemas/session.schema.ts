import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RefreshSessionDocument = HydratedDocument<RefreshSession>;

@Schema({ timestamps: true, collection: 'refresh_tokens' })
export class RefreshSession {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  principalId!: Types.ObjectId;
  @Prop({ type: String, enum: ['app', 'admin'], required: true }) audience!:
    'app' | 'admin';
  @Prop({ type: String, required: true, unique: true }) tokenHash!: string;
  @Prop({ type: String, required: true }) sessionId!: string;
  @Prop({ type: Date, required: true, expires: 0 }) expiresAt!: Date;
  @Prop({ type: Date }) revokedAt?: Date;
  @Prop({ type: String, trim: true }) deviceName?: string;
}
export const RefreshSessionSchema =
  SchemaFactory.createForClass(RefreshSession);
RefreshSessionSchema.index({ principalId: 1, audience: 1 });
