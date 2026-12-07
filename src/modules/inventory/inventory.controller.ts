import {
  BadRequestException,
  Body,
  Controller,
  Get,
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
import { Inventory, InventoryDocument } from './schemas/inventory.schema.js';
import { InventoryService, MovementType } from './inventory.service.js';

@ApiTags('Admin')
@Controller('admin/inventory')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class InventoryController {
  constructor(
    @InjectModel(Inventory.name)
    private readonly inventories: Model<InventoryDocument>,
    private readonly inventoryService: InventoryService,
  ) {}

  @Get() @Permissions('inventory.manage') list() {
    return this.inventories.find().populate('warehouseId productId').lean();
  }
  @Get('low-stock') @Permissions('inventory.manage') lowStock() {
    return this.inventoryService.lowStock();
  }

  @Post('movements') @Permissions('inventory.manage') move(
    @Body()
    dto: {
      warehouseId: string;
      productId: string;
      variantId?: string;
      type: MovementType;
      quantity: number;
      reason: string;
      reference?: string;
      actorId: string;
    },
  ) {
    return this.inventoryService.move(dto);
  }

  @Patch('threshold') @Permissions('inventory.manage') threshold(
    @Body()
    dto: {
      warehouseId: string;
      productId: string;
      variantId?: string;
      threshold: number;
    },
  ) {
    if (!Number.isInteger(dto.threshold) || dto.threshold < 0)
      throw new BadRequestException('Threshold must be a non-negative integer');
    return this.inventories.findOneAndUpdate(
      {
        warehouseId: dto.warehouseId,
        productId: dto.productId,
        variantId: dto.variantId,
      },
      { lowStockThreshold: dto.threshold },
      { new: true, upsert: true },
    );
  }
}
