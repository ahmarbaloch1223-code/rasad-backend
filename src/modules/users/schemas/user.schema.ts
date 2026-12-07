import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ type: String, required: true, unique: true, trim: true })
  phone!: string;
  @Prop({
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
  })
  email?: string;
  @Prop({ type: String, select: false })
  passwordHash?: string;
  @Prop({ type: String, trim: true }) name?: string;
  @Prop({ type: String, trim: true }) businessName?: string;
  @Prop({ type: String, enum: ['B2B', 'B2C'], default: 'B2C' }) customerType!:
    'B2B' | 'B2C';
  @Prop({
    type: String,
    enum: ['PENDING', 'VERIFIED', 'BLOCKED'],
    default: 'PENDING',
  })
  status!: 'PENDING' | 'VERIFIED' | 'BLOCKED';
  @Prop({ type: String, trim: true }) cnic?: string;
  @Prop({ type: String, trim: true }) ntn?: string;
  @Prop({ type: Number, default: 0 }) creditLimitPaisa!: number;
  @Prop({ type: Number, default: 0 }) walletBalancePaisa!: number;
  @Prop({ type: [String], default: [] }) pushTokens!: string[];
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.index({ status: 1 });
