import {
  Body,
  BadRequestException,
  Controller,
  Delete,
  Get,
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
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { PromoCode, PromoCodeDocument } from './schemas/promo.schema.js';
import { CreatePromoDto, UpdatePromoDto } from './dto/promo.dto.js';

@ApiTags('App')
@Controller('app/promotions')
export class AppPromotionsController {
  constructor(
    @InjectModel(PromoCode.name)
    private readonly promotions: Model<PromoCodeDocument>,
  ) {}
  @Public() @Get() active() {
    return this.promotions
      .find({
        status: 'ACTIVE',
        startsAt: { $lte: new Date() },
        endsAt: { $gte: new Date() },
      })
      .lean();
  }
}

@ApiTags('Admin')
@Controller('admin/promotions')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class AdminPromotionsController {
  constructor(
    @InjectModel(PromoCode.name)
    private readonly promotions: Model<PromoCodeDocument>,
  ) {}
  @Get()
  @Permissions('orders.manage')
  list() {
    return this.promotions.find().sort({ createdAt: -1 }).lean();
  }

  @Post()
  @Permissions('orders.manage')
  async create(
    @Body() dto: CreatePromoDto,
  ) {
    this.validatePromoValues(dto.type, dto.value, dto.startsAt, dto.endsAt);
    return this.promotions.create({
      code: dto.code.trim().toUpperCase(),
      type: dto.type,
      value: dto.value,
      minimumOrderPaisa: dto.minimumOrderPaisa,
      usageLimit: dto.usageLimit,
      perUserLimit: dto.perUserLimit,
      startsAt: dto.startsAt,
      endsAt: dto.endsAt,
      status: dto.status,
    });
  }

  @Patch(':id')
  @Permissions('orders.manage')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePromoDto,
  ) {
    const current = await this.promotions.findById(id).lean();
    if (!current) throw new NotFoundException('Promotion not found');
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('At least one promotion field is required');
    }

    const type = dto.type ?? current.type;
    const value = dto.value ?? current.value;
    const startsAt = dto.startsAt ?? current.startsAt;
    const endsAt = dto.endsAt ?? current.endsAt;
    this.validatePromoValues(type, value, startsAt, endsAt);

    const updates: Record<string, unknown> = {
      ...(dto.type !== undefined ? { type: dto.type } : {}),
      ...(dto.value !== undefined ? { value: dto.value } : {}),
      ...(dto.minimumOrderPaisa !== undefined
        ? { minimumOrderPaisa: dto.minimumOrderPaisa }
        : {}),
      ...(dto.usageLimit !== undefined ? { usageLimit: dto.usageLimit } : {}),
      ...(dto.perUserLimit !== undefined
        ? { perUserLimit: dto.perUserLimit }
        : {}),
      ...(dto.startsAt !== undefined ? { startsAt: dto.startsAt } : {}),
      ...(dto.endsAt !== undefined ? { endsAt: dto.endsAt } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.code !== undefined ? { code: dto.code.trim().toUpperCase() } : {}),
    };
    const updated = await this.promotions.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updated) throw new NotFoundException('Promotion not found');
    return updated;
  }

  @Delete(':id')
  @Permissions('orders.manage')
  async archive(
    @Param('id') id: string,
  ) {
    const archived = await this.promotions.findByIdAndUpdate(
      id,
      { status: 'ARCHIVED' },
      { new: true },
    );
    if (!archived) throw new NotFoundException('Promotion not found');
    return archived;
  }

  private validatePromoValues(
    type: 'PERCENT' | 'FIXED' | 'FREE_DELIVERY',
    value: number,
    startsAt: Date,
    endsAt: Date,
  ): void {
    if (type === 'PERCENT' && value > 100) {
      throw new BadRequestException('Percentage promotion value cannot exceed 100');
    }
    if (type === 'PERCENT' && !Number.isInteger(value)) {
      throw new BadRequestException('Percentage promotion value must be a whole number');
    }
    if (type === 'FREE_DELIVERY' && value !== 0) {
      throw new BadRequestException('Free-delivery promotions must have a value of zero');
    }
    if (new Date(startsAt).getTime() > new Date(endsAt).getTime()) {
      throw new BadRequestException('Promotion end time must be after its start time');
    }
  }
}
