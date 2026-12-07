import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type SupportTicketDocument = HydratedDocument<SupportTicket>;

@Schema({ _id: false })
export class SupportMessage {
  @Prop({ type: String, enum: ['APP', 'ADMIN'], required: true }) senderType!:
    'APP' | 'ADMIN';
  @Prop({ type: Types.ObjectId, required: true }) senderId!: Types.ObjectId;
  @Prop({ type: String, required: true, trim: true }) message!: string;
  @Prop({ type: Date, default: () => new Date() }) sentAt!: Date;
}

@Schema({ timestamps: true, collection: 'support_tickets' })
export class SupportTicket {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;
  @Prop({ type: String, required: true, trim: true }) subject!: string;
  @Prop({ type: String, required: true, trim: true }) category!: string;
  @Prop({ type: Types.ObjectId, ref: 'Staff' }) assignedTo?: Types.ObjectId;
  @Prop({
    type: String,
    enum: ['OPEN', 'IN_PROGRESS', 'WAITING', 'RESOLVED', 'CLOSED'],
    default: 'OPEN',
  })
  status!: 'OPEN' | 'IN_PROGRESS' | 'WAITING' | 'RESOLVED' | 'CLOSED';
  @Prop({ type: () => [SupportMessage], default: [] })
  messages!: SupportMessage[];
}
export const SupportTicketSchema = SchemaFactory.createForClass(SupportTicket);
SupportTicketSchema.index({ userId: 1, status: 1 });
SupportTicketSchema.index({ assignedTo: 1, status: 1 });
