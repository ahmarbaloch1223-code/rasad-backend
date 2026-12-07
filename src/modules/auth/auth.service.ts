import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import { Staff, StaffDocument } from '../staff/schemas/staff.schema.js';
import { Role, RoleDocument } from '../staff/schemas/role.schema.js';
import {
  RefreshSession,
  RefreshSessionDocument,
} from './schemas/session.schema.js';
import {
  PasswordReset,
  PasswordResetDocument,
} from './schemas/password-reset.schema.js';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly users: Model<UserDocument>,
    @InjectModel(Staff.name) private readonly staff: Model<StaffDocument>,
    @InjectModel(Role.name) private readonly roles: Model<RoleDocument>,
    @InjectModel(RefreshSession.name)
    private readonly sessions: Model<RefreshSessionDocument>,
    @InjectModel(PasswordReset.name)
    private readonly passwordResets: Model<PasswordResetDocument>,
    private readonly config: ConfigService,
  ) {}

  async appRegister(data: {
    name: string;
    businessName: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<TokenPair> {
    const email = data.email.trim().toLowerCase();
    const phone = data.phone.trim();
    const existing = await this.users.findOne({
      $or: [{ email }, { phone }],
    });
    if (existing)
      throw new ConflictException(
        'An account with this email or mobile number already exists',
      );

    try {
      const user = await this.users.create({
        name: data.name.trim(),
        businessName: data.businessName.trim(),
        email,
        phone,
        passwordHash: await bcrypt.hash(data.password, 12),
        status: 'PENDING',
      });
      return this.issuePair(user.id, 'app');
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException(
          'An account with this email or mobile number already exists',
        );
      }
      throw error;
    }
  }

  async appLogin(identifier: string, password: string): Promise<TokenPair> {
    const value = identifier.trim();
    const filter = value.includes('@')
      ? { email: value.toLowerCase() }
      : { phone: this.normalizePakistaniPhone(value) };
    const user = await this.users.findOne(filter).select('+passwordHash');
    if (!user?.passwordHash)
      throw new UnauthorizedException('Invalid credentials');
    if (user.status === 'BLOCKED')
      throw new ForbiddenException('Customer account is blocked');
    if (!(await bcrypt.compare(password, user.passwordHash)))
      throw new UnauthorizedException('Invalid credentials');
    return this.issuePair(user.id, 'app');
  }

  async completeProfile(
    userId: string,
    data: { name: string; businessName?: string; cnic?: string; ntn?: string },
  ): Promise<UserDocument> {
    const user = await this.users.findByIdAndUpdate(userId, data, {
      new: true,
    });
    if (!user) throw new BadRequestException('Customer not found');
    return user;
  }

  async adminLogin(
    email: string,
    password: string,
    deviceName?: string,
  ): Promise<TokenPair> {
    const member = await this.staff.findOne({
      email: email.toLowerCase().trim(),
    });
    if (!member) throw new UnauthorizedException('Invalid credentials');
    if (member.status === 'LOCKED' || member.status === 'DISABLED')
      throw new ForbiddenException('Staff account unavailable');
    if (member.lockUntil && member.lockUntil > new Date())
      throw new ForbiddenException('Account temporarily locked');

    const valid = await bcrypt.compare(password, member.passwordHash);
    if (!valid) {
      member.failedLoginAttempts += 1;
      if (member.failedLoginAttempts >= 5) {
        member.status = 'LOCKED';
        member.lockUntil = new Date(Date.now() + 15 * 60_000);
      }
      await member.save();
      throw new UnauthorizedException('Invalid credentials');
    }

    member.failedLoginAttempts = 0;
    member.lockUntil = undefined;
    await member.save();

    const roleDocs = await this.roles
      .find({ _id: { $in: member.roleIds } })
      .lean();
    const permissions = [
      ...new Set(roleDocs.flatMap((role) => role.permissions)),
    ];
    const roleIds = member.roleIds.map((id) => id.toString());
    return this.issuePair(member.id, 'admin', deviceName, roleIds, permissions);
  }

  async refresh(refreshToken: string): Promise<TokenPair> {
    const tokenHash = createHash('sha256').update(refreshToken).digest('hex');
    const session = await this.sessions.findOne({
      tokenHash,
      revokedAt: { $exists: false },
    });
    if (!session || session.expiresAt <= new Date())
      throw new UnauthorizedException('Invalid refresh session');

    session.revokedAt = new Date();
    await session.save();

    let roleIds: string[] | undefined;
    let permissions: string[] | undefined;
    if (session.audience === 'admin') {
      const member = await this.staff.findById(session.principalId);
      if (!member || member.status !== 'ACTIVE')
        throw new ForbiddenException('Staff account unavailable');
      const roleDocs = await this.roles
        .find({ _id: { $in: member.roleIds } })
        .lean();
      roleIds = member.roleIds.map((id) => id.toString());
      permissions = [...new Set(roleDocs.flatMap((role) => role.permissions))];
    } else {
      const user = await this.users.findById(session.principalId);
      if (!user || user.status === 'BLOCKED')
        throw new ForbiddenException('Customer account unavailable');
    }

    return this.issuePair(
      session.principalId.toString(),
      session.audience,
      session.deviceName,
      roleIds,
      permissions,
    );
  }

  async logout(refreshToken: string): Promise<void> {
    const tokenHash = createHash('sha256').update(refreshToken).digest('hex');
    await this.sessions.updateOne(
      { tokenHash },
      { $set: { revokedAt: new Date() } },
    );
  }

  async getAdminProfile(staffId: string) {
    const member = await this.staff.findById(staffId).lean();
    if (!member) throw new UnauthorizedException('Staff member not found');
    const roleDocs = await this.roles
      .find({ _id: { $in: member.roleIds } })
      .lean();
    return {
      id: member._id.toString(),
      name: member.name,
      email: member.email,
      status: member.status,
      roles: roleDocs.map((role) => role.name),
      permissions: [...new Set(roleDocs.flatMap((role) => role.permissions))],
      twoFactorEnabled: member.twoFactorEnabled,
    };
  }

  async updateAdminProfile(staffId: string, name: string) {
    const member = await this.staff.findByIdAndUpdate(
      staffId,
      { name },
      { new: true },
    );
    if (!member) throw new UnauthorizedException('Staff member not found');
    return this.getAdminProfile(staffId);
  }

  async changeAdminPassword(
    staffId: string,
    currentSessionId: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const member = await this.staff.findById(staffId);
    if (!member) throw new UnauthorizedException('Staff member not found');

    const currentPasswordValid = await bcrypt.compare(
      currentPassword,
      member.passwordHash,
    );
    if (!currentPasswordValid)
      throw new UnauthorizedException('Current password is incorrect');
    if (currentPassword === newPassword)
      throw new BadRequestException(
        'New password must be different from the current password',
      );

    member.passwordHash = await bcrypt.hash(newPassword, 12);
    await member.save();
    await this.sessions.updateMany(
      {
        principalId: member._id,
        audience: 'admin',
        sessionId: { $ne: currentSessionId },
        revokedAt: { $exists: false },
      },
      { $set: { revokedAt: new Date() } },
    );

    return { changed: true };
  }

  async requestPasswordReset(email: string) {
    const member = await this.staff.findOne({
      email: email.toLowerCase().trim(),
    });
    if (!member) return { sent: true };
    const token = randomBytes(32).toString('base64url');
    await this.passwordResets.deleteMany({ staffId: member._id });
    await this.passwordResets.create({
      staffId: member._id,
      tokenHash: createHash('sha256').update(token).digest('hex'),
      expiresAt: new Date(Date.now() + 60 * 60_000),
    });
    return {
      sent: true,
      ...(this.config.get('NODE_ENV') === 'development'
        ? { devResetToken: token }
        : {}),
    };
  }

  async resetPassword(token: string, password: string) {
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const reset = await this.passwordResets.findOne({
      tokenHash,
      usedAt: { $exists: false },
    });
    if (!reset || reset.expiresAt <= new Date())
      throw new BadRequestException('Reset link is invalid or expired');
    const member = await this.staff.findById(reset.staffId);
    if (!member) throw new BadRequestException('Staff member not found');
    member.passwordHash = await bcrypt.hash(password, 12);
    member.failedLoginAttempts = 0;
    member.lockUntil = undefined;
    member.status = 'ACTIVE';
    await member.save();
    reset.usedAt = new Date();
    await reset.save();
    await this.sessions.updateMany(
      { principalId: member._id, audience: 'admin' },
      { $set: { revokedAt: new Date() } },
    );
    return { reset: true };
  }

  async revokeSession(
    principalId: string,
    audience: 'app' | 'admin',
    sessionId: string,
  ) {
    await this.sessions.updateOne(
      { principalId: new Types.ObjectId(principalId), audience, sessionId },
      { $set: { revokedAt: new Date() } },
    );
    return { revoked: true };
  }

  async pushToken(userId: string, pushToken: string): Promise<void> {
    await this.users.findByIdAndUpdate(userId, {
      $addToSet: { pushTokens: pushToken },
    });
  }

  async listSessions(
    principalId: string,
    audience: 'app' | 'admin',
  ): Promise<RefreshSession[]> {
    return this.sessions
      .find({
        principalId: new Types.ObjectId(principalId),
        audience,
        revokedAt: { $exists: false },
      })
      .lean();
  }

  private async issuePair(
    principalId: string,
    audience: 'app' | 'admin',
    deviceName?: string,
    roleIds?: string[],
    permissions?: string[],
  ): Promise<TokenPair> {
    const sessionId = randomUUID();
    const refreshToken = randomBytes(48).toString('base64url');
    const refreshHash = createHash('sha256').update(refreshToken).digest('hex');
    await this.sessions.create({
      principalId: new Types.ObjectId(principalId),
      audience,
      sessionId,
      tokenHash: refreshHash,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      deviceName,
    });

    const accessSecret = this.config.getOrThrow<string>('JWT_ACCESS_SECRET');
    const accessExpires =
      this.config.get<string>('JWT_ACCESS_EXPIRES') ?? '15m';
    const accessToken = jwt.sign(
      { sub: principalId, aud: audience, sessionId, roleIds, permissions },
      accessSecret,
      { expiresIn: accessExpires } as SignOptions,
    );

    return { accessToken, refreshToken, expiresIn: accessExpires };
  }

  private normalizePakistaniPhone(value: string): string {
    const digits = value.replace(/\D/g, '');
    if (/^3\d{9}$/.test(digits)) return `+92${digits}`;
    if (/^03\d{9}$/.test(digits)) return `+92${digits.slice(1)}`;
    if (/^923\d{9}$/.test(digits)) return `+${digits}`;
    return value;
  }
}
