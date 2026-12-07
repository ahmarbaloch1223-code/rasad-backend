import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type AuditLogDocument = HydratedDocument<AuditLog>;

@Schema({ timestamps: true, collection: 'audit_logs' })
export class AuditLog {
  @Prop({ type: Types.ObjectId, required: true }) actorId!: Types.ObjectId;
  @Prop({ type: String, enum: ['APP', 'ADMIN', 'SYSTEM'], required: true })
  actorType!: 'APP' | 'ADMIN' | 'SYSTEM';
  @Prop({ type: String, required: true }) action!: string;
  @Prop({ type: String, required: true }) entity!: string;
  @Prop({ type: String, trim: true }) entityId?: string;
  @Prop({ type: Object }) before?: Record<string, unknown>;
  @Prop({ type: Object }) after?: Record<string, unknown>;
  @Prop({ type: String, trim: true }) ip?: string;
}
export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
AuditLogSchema.index({ actorId: 1, createdAt: -1 });
AuditLogSchema.index({ entity: 1, entityId: 1, createdAt: -1 });
AuditLogSchema.index({ createdAt: -1 });
