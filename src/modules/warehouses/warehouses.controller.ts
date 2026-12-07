import {
  Body,
  Controller,
  Get,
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
import { Warehouse, WarehouseDocument } from './schemas/warehouse.schema.js';

@ApiTags('Admin')
@Controller('admin/warehouses')
@UseGuards(JwtAuthGuard, AdminAudienceGuard)
@ApiBearerAuth()
export class WarehousesController {
  constructor(
    @InjectModel(Warehouse.name)
    private readonly warehouses: Model<WarehouseDocument>,
  ) {}
  @Get() list() {
    return this.warehouses.find().lean();
  }
  @Post() create(
    @Body() dto: { name: string; city: string; address?: string },
  ) {
    return this.warehouses.create(dto);
  }
  @Patch(':id') update(
    @Param('id') id: string,
    @Body() dto: Record<string, unknown>,
  ) {
    return this.warehouses.findByIdAndUpdate(id, dto, { new: true });
  }
}
