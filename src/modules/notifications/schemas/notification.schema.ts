import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type NotificationDocument = HydratedDocument<NotificationCampaign>;
export type NotificationInboxDocument = HydratedDocument<NotificationInbox>;

@Schema({ timestamps: true, collection: 'notifications' })
export class NotificationCampaign {
  @Prop({ type: String, required: true, trim: true }) title!: string;
  @Prop({ type: String, required: true, trim: true }) body!: string;
  @Prop({
    type: String,
    enum: ['PUSH', 'SMS', 'EMAIL', 'WHATSAPP'],
    required: true,
  })
  channel!: 'PUSH' | 'SMS' | 'EMAIL' | 'WHATSAPP';
  @Prop({ type: Object, default: {} }) audience!: Record<string, unknown>;
  @Prop({ type: Date }) scheduledAt?: Date;
  @Prop({
    type: String,
    enum: ['DRAFT', 'SCHEDULED', 'SENDING', 'SENT', 'FAILED'],
    default: 'DRAFT',
  })
  status!: 'DRAFT' | 'SCHEDULED' | 'SENDING' | 'SENT' | 'FAILED';
  @Prop({ type: Number, default: 0 }) recipientCount!: number;
}
export const NotificationSchema =
  SchemaFactory.createForClass(NotificationCampaign);
NotificationSchema.index({ status: 1, scheduledAt: 1 });

@Schema({ timestamps: true, collection: 'notification_inbox' })
export class NotificationInbox {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;
  @Prop({ type: String, required: true, trim: true }) title!: string;
  @Prop({ type: String, required: true, trim: true }) body!: string;
  @Prop({ type: Date }) readAt?: Date;
}
export const NotificationInboxSchema =
  SchemaFactory.createForClass(NotificationInbox);
NotificationInboxSchema.index({ userId: 1, createdAt: -1 });
