import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type StaffDocument = HydratedDocument<Staff>;

@Schema({ timestamps: true, collection: 'staff' })
export class Staff {
  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email!: string;
  @Prop({ type: String, required: true }) passwordHash!: string;
  @Prop({ type: String, required: true, trim: true }) name!: string;
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Role' }], default: [] })
  roleIds!: Types.ObjectId[];
  @Prop({
    type: String,
    enum: ['ACTIVE', 'LOCKED', 'DISABLED'],
    default: 'ACTIVE',
  })
  status!: 'ACTIVE' | 'LOCKED' | 'DISABLED';
  @Prop({ type: Number, default: 0 }) failedLoginAttempts!: number;
  @Prop({ type: Date }) lockUntil?: Date;
  @Prop({ type: Boolean, default: false }) twoFactorEnabled!: boolean;
}

export const StaffSchema = SchemaFactory.createForClass(Staff);
StaffSchema.index({ status: 1 });
