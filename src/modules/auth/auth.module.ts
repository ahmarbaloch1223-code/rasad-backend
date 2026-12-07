import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Staff, StaffSchema } from '../staff/schemas/staff.schema.js';
import { Role, RoleSchema } from '../staff/schemas/role.schema.js';
import {
  RefreshSession,
  RefreshSessionSchema,
} from './schemas/session.schema.js';
import {
  PasswordReset,
  PasswordResetSchema,
} from './schemas/password-reset.schema.js';
import { AuthService } from './auth.service.js';
import {
  AppAuthController,
  AdminAuthController,
  AppAccountController,
  AdminAccountController,
} from './auth.controller.js';

@Module({
  imports: [
    JwtModule.register({}),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Staff.name, schema: StaffSchema },
      { name: Role.name, schema: RoleSchema },
      { name: RefreshSession.name, schema: RefreshSessionSchema },
      { name: PasswordReset.name, schema: PasswordResetSchema },
    ]),
  ],
  controllers: [
    AppAuthController,
    AdminAuthController,
    AppAccountController,
    AdminAccountController,
  ],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
