import {
  Body,
  Controller,
  Get,
  BadRequestException,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AdminAudienceGuard } from '../../common/guards/audience.guard.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { Rider, RiderDocument } from './schemas/rider.schema.js';
import { CreateRiderDto, UpdateRiderDto } from './dto/rider.dto.js';

@ApiTags('Admin')
@Controller('admin/riders')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class RidersController {
  constructor(
    @InjectModel(Rider.name) private readonly riders: Model<RiderDocument>,
  ) {}
  @Get()
  @Permissions('orders.manage')
  list() {
    return this.riders.find().sort({ createdAt: -1 }).lean();
  }

  @Post()
  @Permissions('orders.manage')
  create(@Body() dto: CreateRiderDto) {
    return this.riders.create({
      name: dto.name.trim(),
      phone: dto.phone.trim(),
      ...(dto.zoneId !== undefined ? { zoneId: dto.zoneId.trim() } : {}),
    });
  }

  @Patch(':id')
  @Permissions('orders.manage')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateRiderDto,
  ) {
    const updates = {
      ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
      ...(dto.phone !== undefined ? { phone: dto.phone.trim() } : {}),
      ...(dto.zoneId !== undefined ? { zoneId: dto.zoneId.trim() } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    };
    if (Object.keys(updates).length === 0) {
      throw new BadRequestException('At least one rider field is required');
    }

    const updated = await this.riders.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updated) throw new NotFoundException('Rider not found');
    return updated;
  }
}
