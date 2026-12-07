import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import bcrypt from 'bcrypt';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AdminAudienceGuard } from '../../common/guards/audience.guard.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { Staff, StaffDocument } from './schemas/staff.schema.js';
import { Role, RoleDocument } from './schemas/role.schema.js';
import {
  CreateRoleDto,
  CreateStaffDto,
  UpdateStaffDto,
} from './dto/staff.dto.js';

@ApiTags('Admin')
@Controller('admin/staff')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class StaffController {
  constructor(
    @InjectModel(Staff.name) private readonly staff: Model<StaffDocument>,
  ) {}

  @Get()
  @Permissions('staff.manage')
  list() {
    return this.staff.find().select('-passwordHash').lean();
  }

  @Post()
  @Permissions('staff.manage')
  async create(@Body() dto: CreateStaffDto) {
    return this.staff.create({
      email: dto.email.toLowerCase(),
      name: dto.name,
      passwordHash: await bcrypt.hash(dto.password, 12),
      roleIds: dto.roleIds.map((id) => new Types.ObjectId(id)),
    });
  }

  @Patch(':id')
  @Permissions('staff.manage')
  update(@Param('id') id: string, @Body() dto: UpdateStaffDto) {
    return this.staff
      .findByIdAndUpdate(
        id,
        {
          ...(dto.name ? { name: dto.name } : {}),
          ...(dto.status ? { status: dto.status } : {}),
          ...(dto.roleIds
            ? {
                roleIds: dto.roleIds.map(
                  (roleId) => new Types.ObjectId(roleId),
                ),
              }
            : {}),
        },
        { new: true },
      )
      .select('-passwordHash');
  }

  @Delete(':id')
  @Permissions('staff.manage')
  async remove(@Param('id') id: string) {
    await this.staff.findByIdAndUpdate(id, { status: 'DISABLED' });
    return { disabled: true };
  }
}

@ApiTags('Admin')
@Controller('admin/roles')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class RolesController {
  constructor(
    @InjectModel(Role.name) private readonly roles: Model<RoleDocument>,
  ) {}

  @Get()
  @Permissions('staff.manage')
  list() {
    return this.roles.find().lean();
  }

  @Post()
  @Permissions('staff.manage')
  create(@Body() dto: CreateRoleDto) {
    return this.roles.create(dto);
  }

  @Patch(':id')
  @Permissions('staff.manage')
  update(@Param('id') id: string, @Body() dto: CreateRoleDto) {
    return this.roles.findByIdAndUpdate(id, dto, { new: true });
  }
}
