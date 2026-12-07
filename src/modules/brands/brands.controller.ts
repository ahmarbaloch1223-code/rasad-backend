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
import { Model } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AdminAudienceGuard } from '../../common/guards/audience.guard.js';
import { Brand, BrandDocument } from './schemas/brand.schema.js';

@ApiTags('App')
@Controller('app/brands')
export class AppBrandsController {
  constructor(
    @InjectModel(Brand.name) private readonly brands: Model<BrandDocument>,
  ) {}
  @Public() @Get() list() {
    return this.brands.find({ status: 'ACTIVE' }).sort({ name: 1 }).lean();
  }
}

@ApiTags('Admin')
@Controller('admin/brands')
@UseGuards(JwtAuthGuard, AdminAudienceGuard)
@ApiBearerAuth()
export class AdminBrandsController {
  constructor(
    @InjectModel(Brand.name) private readonly brands: Model<BrandDocument>,
  ) {}
  @Get() list() {
    return this.brands.find().lean();
  }
  @Post() create(@Body() dto: { name: string; slug: string }) {
    return this.brands.create(dto);
  }
  @Patch(':id') update(
    @Param('id') id: string,
    @Body() dto: Record<string, unknown>,
  ) {
    return this.brands.findByIdAndUpdate(id, dto, { new: true });
  }
  @Delete(':id') archive(@Param('id') id: string) {
    return this.brands.findByIdAndUpdate(
      id,
      { status: 'ARCHIVED' },
      { new: true },
    );
  }
}
