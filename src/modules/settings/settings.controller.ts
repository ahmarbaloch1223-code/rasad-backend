import { Body, Controller, Get, Patch, UseGuards, Req } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { Request } from 'express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AdminAudienceGuard } from '../../common/guards/audience.guard.js';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthPrincipal } from '../../common/decorators/current-user.decorator.js';
import { RasadSettings, SettingsDocument } from './schemas/settings.schema.js';
import {
  AuditLog,
  AuditLogDocument,
} from '../audit-logs/schemas/audit-log.schema.js';
import { UpdateSettingsDto } from './dto/update-settings.dto.js';

@ApiTags('Admin')
@Controller('admin/settings')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class SettingsController {
  constructor(
    @InjectModel(RasadSettings.name)
    private readonly settings: Model<SettingsDocument>,
    @InjectModel(AuditLog.name) private readonly audit: Model<AuditLogDocument>,
  ) {}

  @Get() @Permissions('staff.manage') get() {
    return this.settings.find().lean();
  }

  @Patch() @Permissions('staff.manage') async update(
    @Body() dto: UpdateSettingsDto,
    @CurrentUser() actor: AuthPrincipal,
    @Req() request: Request,
  ) {
    const before = await this.settings.findOne({ key: dto.key }).lean();
    const after = await this.settings.findOneAndUpdate(
      { key: dto.key },
      { value: dto.value },
      { new: true, upsert: true },
    );
    await this.audit.create({
      actorId: new Types.ObjectId(actor.sub),
      actorType: 'ADMIN',
      action: 'UPDATE',
      entity: 'SETTING',
      entityId: dto.key,
      before: before
        ? (before as unknown as Record<string, unknown>)
        : undefined,
      after: after.toObject() as unknown as Record<string, unknown>,
      ip: request.ip,
    });
    return after;
  }
}
