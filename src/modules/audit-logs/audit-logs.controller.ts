import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AdminAudienceGuard } from '../../common/guards/audience.guard.js';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema.js';

@ApiTags('Admin')
@Controller('admin/audit-logs')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class AuditLogsController {
  constructor(
    @InjectModel(AuditLog.name) private readonly audit: Model<AuditLogDocument>,
  ) {}

  @Get() @Permissions('staff.manage') async list(
    @Query()
    query: {
      actorId?: string;
      entity?: string;
      action?: string;
      page?: number;
      pageSize?: number;
    },
  ) {
    const page = Number(query.page ?? 1);
    const pageSize = Math.min(Number(query.pageSize ?? 20), 100);
    const filter: Record<string, unknown> = {};
    if (query.actorId) filter.actorId = query.actorId;
    if (query.entity) filter.entity = query.entity;
    if (query.action) filter.action = query.action;
    const [items, total] = await Promise.all([
      this.audit
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      this.audit.countDocuments(filter),
    ]);
    return {
      items,
      page,
      pageSize,
      total,
      hasNextPage: page * pageSize < total,
    };
  }

  @Get(':id') @Permissions('staff.manage') get(@Param('id') id: string) {
    return this.audit.findById(id).lean();
  }
}
