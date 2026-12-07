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
  Query,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AdminAudienceGuard } from '../../common/guards/audience.guard.js';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { Banner, BannerDocument } from './schemas/banner.schema.js';
import { CreateBannerDto, UpdateBannerDto } from './dto/banner.dto.js';

@ApiTags('App')
@Controller('app/banners')
export class AppBannersController {
  constructor(
    @InjectModel(Banner.name) private readonly banners: Model<BannerDocument>,
  ) {}
  @Public() @Get() active(@Query('placement') placement?: string) {
    const now = new Date();
    return this.banners
      .find({
        status: 'ACTIVE',
        ...(placement ? { placement } : {}),
        $or: [
          { schedule: { $exists: false } },
          {
            'schedule.startsAt': { $lte: now },
            'schedule.endsAt': { $gte: now },
          },
        ],
      })
      .sort({ sortOrder: 1 })
      .lean();
  }
}

@ApiTags('Admin')
@Controller('admin/banners')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class AdminBannersController {
  constructor(
    @InjectModel(Banner.name) private readonly banners: Model<BannerDocument>,
  ) {}
  @Get()
  @Permissions('orders.manage')
  list() {
    return this.banners.find().sort({ sortOrder: 1 }).lean();
  }

  @Post()
  @Permissions('orders.manage')
  create(@Body() dto: CreateBannerDto) {
    this.validateSchedule(dto.startsAt, dto.endsAt);
    const { startsAt, endsAt, ...fields } = dto;
    return this.banners.create({
      ...fields,
      title: dto.title.trim(),
      imageUrl: dto.imageUrl.trim(),
      placement: dto.placement?.trim(),
      ...(startsAt && endsAt ? { schedule: { startsAt, endsAt } } : {}),
    });
  }

  @Patch(':id')
  @Permissions('orders.manage')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateBannerDto,
  ) {
    const current = await this.banners.findById(id).lean();
    if (!current) throw new NotFoundException('Banner not found');
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('At least one banner field is required');
    }

    const startsAt =
      dto.startsAt ?? current.schedule?.startsAt;
    const endsAt =
      dto.endsAt ?? current.schedule?.endsAt;
    if (dto.startsAt !== undefined || dto.endsAt !== undefined) {
      this.validateSchedule(startsAt, endsAt);
    }

    const updates = {
      ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
      ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl.trim() } : {}),
      ...(dto.placement !== undefined ? { placement: dto.placement.trim() } : {}),
      ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.startsAt !== undefined || dto.endsAt !== undefined
        ? { schedule: { startsAt, endsAt } }
        : {}),
    };
    const updated = await this.banners.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updated) throw new NotFoundException('Banner not found');
    return updated;
  }

  @Delete(':id')
  @Permissions('orders.manage')
  async archive(
    @Param('id') id: string,
  ) {
    const archived = await this.banners.findByIdAndUpdate(
      id,
      { status: 'ARCHIVED' },
      { new: true },
    );
    if (!archived) throw new NotFoundException('Banner not found');
    return archived;
  }

  private validateSchedule(startsAt?: Date, endsAt?: Date): void {
    if ((startsAt && !endsAt) || (!startsAt && endsAt)) {
      throw new BadRequestException('Both banner schedule dates are required');
    }
    if (
      startsAt &&
      endsAt &&
      new Date(startsAt).getTime() > new Date(endsAt).getTime()
    ) {
      throw new BadRequestException('Banner end time must be after its start time');
    }
  }
}
