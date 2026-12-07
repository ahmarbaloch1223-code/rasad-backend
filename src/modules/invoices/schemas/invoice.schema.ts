import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type InvoiceDocument = HydratedDocument<Invoice>;

@Schema({ timestamps: true, collection: 'invoices' })
export class Invoice {
  @Prop({
    type: Types.ObjectId,
    ref: 'RasadOrder',
    required: true,
    unique: true,
  })
  orderId!: Types.ObjectId;
  @Prop({ type: String, required: true, unique: true }) invoiceNumber!: string;
  @Prop({ type: Object, required: true }) data!: Record<string, unknown>;
  @Prop({ type: Date, required: true, default: () => new Date() })
  issuedAt!: Date;
}
export const InvoiceSchema = SchemaFactory.createForClass(Invoice);
