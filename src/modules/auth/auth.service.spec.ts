import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Types } from 'mongoose';
import bcrypt from 'bcrypt';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service.js';

function createService(member: {
  _id: Types.ObjectId;
  passwordHash: string;
  save: ReturnType<typeof vi.fn>;
}) {
  const staff = { findById: vi.fn().mockResolvedValue(member) };
  const sessions = {
    updateMany: vi.fn().mockResolvedValue({ modifiedCount: 1 }),
  };
  const service = new AuthService(
    {} as never,
    staff as never,
    {} as never,
    sessions as never,
    {} as never,
    {} as never,
  );
  return { service, staff, sessions, member };
}

describe('AuthService admin password change', () => {
  it('rejects a wrong current password without changing the account', async () => {
    const member = {
      _id: new Types.ObjectId(),
      passwordHash: await bcrypt.hash('CurrentPassword123!', 4),
      save: vi.fn(),
    };
    const { service, sessions } = createService(member);

    await expect(
      service.changeAdminPassword(
        member._id.toString(),
        'current-session',
        'wrong-password',
        'NewPassword123!',
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(member.save).not.toHaveBeenCalled();
    expect(sessions.updateMany).not.toHaveBeenCalled();
  });

  it('updates the password and revokes other active admin sessions only', async () => {
    const member = {
      _id: new Types.ObjectId(),
      passwordHash: await bcrypt.hash('CurrentPassword123!', 4),
      save: vi.fn().mockResolvedValue(undefined),
    };
    const { service, sessions } = createService(member);

    await expect(
      service.changeAdminPassword(
        member._id.toString(),
        'current-session',
        'CurrentPassword123!',
        'NewPassword123!',
      ),
    ).resolves.toEqual({ changed: true });

    expect(await bcrypt.compare('NewPassword123!', member.passwordHash)).toBe(
      true,
    );
    expect(member.save).toHaveBeenCalledOnce();
    expect(sessions.updateMany).toHaveBeenCalledWith(
      {
        principalId: member._id,
        audience: 'admin',
        sessionId: { $ne: 'current-session' },
        revokedAt: { $exists: false },
      },
      { $set: { revokedAt: expect.any(Date) } },
    );
  });
});

describe('AuthService app password authentication', () => {
  it('creates a password account with normalized email and a password hash', async () => {
    const users = {
      findOne: vi.fn().mockResolvedValue(null),
      create: vi
        .fn()
        .mockResolvedValue({ id: new Types.ObjectId().toString() }),
    };
    const sessions = { create: vi.fn().mockResolvedValue({}) };
    const config = {
      getOrThrow: vi.fn().mockReturnValue('test-secret'),
      get: vi.fn().mockReturnValue('15m'),
    };
    const service = new AuthService(
      users as never,
      {} as never,
      {} as never,
      sessions as never,
      {} as never,
      config as never,
    );

    const tokens = await service.appRegister({
      name: '  Ahmed Khan ',
      businessName: '  Ahmed Kiryana ',
      email: ' AHMED@example.com ',
      phone: '+923001234567',
      password: 'StrongPass123',
    });

    expect(users.findOne).toHaveBeenCalledWith({
      $or: [{ email: 'ahmed@example.com' }, { phone: '+923001234567' }],
    });
    const savedUser = users.create.mock.calls[0][0];
    expect(savedUser).toMatchObject({
      name: 'Ahmed Khan',
      businessName: 'Ahmed Kiryana',
      email: 'ahmed@example.com',
      phone: '+923001234567',
      status: 'PENDING',
    });
    expect(await bcrypt.compare('StrongPass123', savedUser.passwordHash)).toBe(
      true,
    );
    expect(tokens.accessToken).toEqual(expect.any(String));
    expect(tokens.refreshToken).toEqual(expect.any(String));
    expect(sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        principalId: expect.any(Types.ObjectId),
        audience: 'app',
      }),
    );
  });

  it('does not create an account when its email or phone is already registered', async () => {
    const users = {
      findOne: vi.fn().mockResolvedValue({ _id: new Types.ObjectId() }),
      create: vi.fn(),
    };
    const service = new AuthService(
      users as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );

    await expect(
      service.appRegister({
        name: 'Ahmed Khan',
        businessName: 'Ahmed Kiryana',
        email: 'ahmed@example.com',
        phone: '+923001234567',
        password: 'StrongPass123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(users.create).not.toHaveBeenCalled();
  });

  it.each([
    {
      identifier: '03001234567',
      filter: { phone: '+923001234567' },
    },
    {
      identifier: ' Ahmed@Example.com ',
      filter: { email: 'ahmed@example.com' },
    },
  ])(
    'logs in with $identifier and issues an app session',
    async ({ identifier, filter }) => {
      const member = {
        id: new Types.ObjectId().toString(),
        passwordHash: await bcrypt.hash('StrongPass123', 4),
        status: 'PENDING',
      };
      const query = { select: vi.fn().mockResolvedValue(member) };
      const users = { findOne: vi.fn().mockReturnValue(query) };
      const sessions = { create: vi.fn().mockResolvedValue({}) };
      const config = {
        getOrThrow: vi.fn().mockReturnValue('test-secret'),
        get: vi.fn().mockReturnValue('15m'),
      };
      const service = new AuthService(
        users as never,
        {} as never,
        {} as never,
        sessions as never,
        {} as never,
        config as never,
      );

      const tokens = await service.appLogin(identifier, 'StrongPass123');

      expect(users.findOne).toHaveBeenCalledWith(filter);
      expect(query.select).toHaveBeenCalledWith('+passwordHash');
      expect(tokens.accessToken).toEqual(expect.any(String));
      expect(tokens.refreshToken).toEqual(expect.any(String));
      expect(sessions.create).toHaveBeenCalledWith(
        expect.objectContaining({
          audience: 'app',
          principalId: expect.any(Types.ObjectId),
        }),
      );
    },
  );
});
