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
import { Model, Types } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AdminAudienceGuard } from '../../common/guards/audience.guard.js';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { Delivery, DeliveryDocument } from './schemas/delivery.schema.js';

@ApiTags('Admin')
@Controller('admin/deliveries')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class DeliveriesController {
  constructor(
    @InjectModel(Delivery.name)
    private readonly deliveries: Model<DeliveryDocument>,
  ) {}

  @Get() @Permissions('orders.manage') list() {
    return this.deliveries.find().populate('orderId riderId').lean();
  }
  @Post(':orderId/assign') @Permissions('orders.manage') assign(
    @Param('orderId') orderId: string,
    @Body() dto: { riderId: string; zoneId?: string },
  ) {
    return this.deliveries.findOneAndUpdate(
      { orderId: new Types.ObjectId(orderId) },
      {
        $set: {
          riderId: new Types.ObjectId(dto.riderId),
          zoneId: dto.zoneId,
          status: 'ASSIGNED',
        },
      },
      { new: true, upsert: true },
    );
  }
  @Patch(':orderId/status') @Permissions('orders.manage') update(
    @Param('orderId') orderId: string,
    @Body()
    dto: {
      status: DeliveryDocument['status'];
      proofImageUrl?: string;
      otp?: string;
    },
  ) {
    return this.deliveries.findOneAndUpdate(
      { orderId: new Types.ObjectId(orderId) },
      dto,
      { new: true },
    );
  }
  @Post(':orderId/cod-reconcile') @Permissions('payments.manage') reconcile(
    @Param('orderId') orderId: string,
    @Body() dto: { amountPaisa: number },
  ) {
    return this.deliveries.findOneAndUpdate(
      { orderId: new Types.ObjectId(orderId) },
      { codCollectedPaisa: dto.amountPaisa },
      { new: true },
    );
  }
}
