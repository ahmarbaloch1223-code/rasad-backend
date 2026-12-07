import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { AdminAudienceGuard } from '../../common/guards/audience.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { User, UserDocument } from './schemas/user.schema.js';

@ApiTags('Admin')
@Controller('admin/customers')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class AdminCustomersController {
  constructor(
    @InjectModel(User.name) private readonly users: Model<UserDocument>,
  ) {}

  @Get()
  @Permissions('customers.manage')
  async list(
    @Query('page') requestedPage = '1',
    @Query('pageSize') requestedPageSize = '50',
  ) {
    const page = Math.max(1, Number(requestedPage) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(requestedPageSize) || 50));
    const filter = {};
    const [items, total] = await Promise.all([
      this.users
        .find(filter)
        .select(
          'phone name businessName customerType status creditLimitPaisa walletBalancePaisa createdAt updatedAt',
        )
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      this.users.countDocuments(filter),
    ]);

    return {
      items,
      page,
      pageSize,
      total,
      hasNextPage: page * pageSize < total,
    };
  }

  @Patch(':id')
  @Permissions('customers.manage')
  async update(
    @Param('id') id: string,
    @Body()
    dto: {
      status?: 'PENDING' | 'VERIFIED' | 'BLOCKED';
      creditLimitPaisa?: number;
    },
  ) {
    if (
      dto.status !== undefined &&
      !['PENDING', 'VERIFIED', 'BLOCKED'].includes(dto.status)
    ) {
      throw new BadRequestException('Invalid customer status');
    }
    if (
      dto.creditLimitPaisa !== undefined &&
      (!Number.isSafeInteger(dto.creditLimitPaisa) || dto.creditLimitPaisa < 0)
    ) {
      throw new BadRequestException(
        'Credit limit must be a non-negative integer in paisa',
      );
    }
    if (dto.status === undefined && dto.creditLimitPaisa === undefined) {
      throw new BadRequestException('At least one customer field is required');
    }

    const updated = await this.users
      .findByIdAndUpdate(
        id,
        {
          ...(dto.status !== undefined ? { status: dto.status } : {}),
          ...(dto.creditLimitPaisa !== undefined
            ? { creditLimitPaisa: dto.creditLimitPaisa }
            : {}),
        },
        { new: true, runValidators: true },
      )
      .select(
        'phone name businessName customerType status creditLimitPaisa walletBalancePaisa createdAt updatedAt',
      )
      .lean();
    if (!updated) throw new NotFoundException('Customer not found');
    return updated;
  }
}
