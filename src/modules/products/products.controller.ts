import {
  Body,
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
import { Product, ProductDocument } from './schemas/product.schema.js';

interface ProductQuery {
  q?: string;
  categoryId?: string;
  brandId?: string;
  page?: number;
  pageSize?: number;
}

@ApiTags('App')
@Controller('app/products')
export class AppProductsController {
  constructor(
    @InjectModel(Product.name)
    private readonly products: Model<ProductDocument>,
  ) {}

  @Public()
  @Get()
  async list(@Query() query: ProductQuery) {
    const page = Number(query.page ?? 1);
    const pageSize = Math.min(Number(query.pageSize ?? 20), 100);
    const filter: Record<string, unknown> = { status: 'ACTIVE' };
    if (query.categoryId) filter.categoryId = query.categoryId;
    if (query.brandId) filter.brandId = query.brandId;
    if (query.q) filter.$text = { $search: query.q };
    const [items, total] = await Promise.all([
      this.products
        .find(filter)
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      this.products.countDocuments(filter),
    ]);
    return {
      items,
      page,
      pageSize,
      total,
      hasNextPage: page * pageSize < total,
    };
  }

  @Public() @Get(':id') async get(@Param('id') id: string) {
    const product = await this.products.findOne({ _id: id, status: 'ACTIVE' }).lean();
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }
}

@ApiTags('Admin')
@Controller('admin/products')
@UseGuards(JwtAuthGuard, AdminAudienceGuard)
@ApiBearerAuth()
export class AdminProductsController {
  constructor(
    @InjectModel(Product.name)
    private readonly products: Model<ProductDocument>,
  ) {}
  @Get() list() {
    return this.products.find().populate('brandId categoryId').lean();
  }
  @Post() create(@Body() dto: Record<string, unknown>) {
    return this.products.create(dto);
  }
  @Get(':id') get(@Param('id') id: string) {
    return this.products.findById(id).populate('brandId categoryId');
  }
  @Patch(':id') update(
    @Param('id') id: string,
    @Body() dto: Record<string, unknown>,
  ) {
    return this.products.findByIdAndUpdate(id, dto, { new: true });
  }
  @Delete(':id') archive(@Param('id') id: string) {
    return this.products.findByIdAndUpdate(
      id,
      { status: 'ARCHIVED' },
      { new: true },
    );
  }
}
