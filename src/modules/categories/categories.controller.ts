import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { AdminAudienceGuard } from '../../common/guards/audience.guard.js';
import { Category, CategoryDocument } from './schemas/category.schema.js';

@ApiTags('App')
@Controller('app/categories')
export class AppCategoriesController {
  constructor(
    @InjectModel(Category.name)
    private readonly categories: Model<CategoryDocument>,
  ) {}
  @Public()
  @Get()
  list(@Query('page') page = 1, @Query('pageSize') pageSize = 20) {
    return this.categories
      .find({ status: 'ACTIVE' })
      .sort({ sortOrder: 1 })
      .skip((Number(page) - 1) * Number(pageSize))
      .limit(Number(pageSize))
      .lean();
  }
}

@ApiTags('Admin')
@Controller('admin/categories')
@UseGuards(JwtAuthGuard, AdminAudienceGuard)
@ApiBearerAuth()
export class AdminCategoriesController {
  constructor(
    @InjectModel(Category.name)
    private readonly categories: Model<CategoryDocument>,
  ) {}
  @Get() list() {
    return this.categories.find().sort({ sortOrder: 1 }).lean();
  }
  @Post() create(
    @Body()
    dto: {
      name: string;
      slug: string;
      parentId?: string;
      sortOrder?: number;
      tone?: string;
    },
  ) {
    return this.categories.create(dto);
  }
  @Patch(':id') update(
    @Param('id') id: string,
    @Body() dto: Record<string, unknown>,
  ) {
    return this.categories.findByIdAndUpdate(id, dto, { new: true });
  }
  @Delete(':id') archive(@Param('id') id: string) {
    return this.categories.findByIdAndUpdate(
      id,
      { status: 'ARCHIVED' },
      { new: true },
    );
  }
}
