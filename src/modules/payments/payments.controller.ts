import {
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import {
  AppAudienceGuard,
  AdminAudienceGuard,
} from '../../common/guards/audience.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthPrincipal } from '../../common/decorators/current-user.decorator.js';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { Payment, PaymentDocument } from './schemas/payment.schema.js';
import {
  RasadOrder,
  OrderDocument,
} from '../orders/schemas/order.schema.js';
import { InitiatePaymentDto } from './dto/initiate-payment.dto.js';

@ApiTags('App')
@Controller('app/payments')
@UseGuards(JwtAuthGuard, AppAudienceGuard)
@ApiBearerAuth()
export class AppPaymentsController {
  constructor(
    @InjectModel(Payment.name)
    private readonly payments: Model<PaymentDocument>,
    @InjectModel(RasadOrder.name)
    private readonly orders: Model<OrderDocument>,
  ) {}

  @Post('initiate')
  async initiate(
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: InitiatePaymentDto,
  ) {
    const userId = new Types.ObjectId(user.sub);
    const orderId = new Types.ObjectId(dto.orderId);
    const order = await this.orders.findOne({ _id: orderId, userId }).lean();
    if (!order) throw new NotFoundException('Order not found');
    if (order.paymentMethod !== 'COD')
      throw new NotFoundException('Cash-on-delivery order not found');
    if (order.totalPaisa !== dto.amountPaisa)
      throw new ConflictException('Payment amount does not match the order total');

    const existing = await this.payments.findOne({ orderId, userId }).lean();
    if (existing) {
      if (existing.amountPaisa !== dto.amountPaisa)
        throw new ConflictException('A payment record already exists for this order');
      return existing;
    }

    return this.payments.create({
      orderId,
      userId,
      method: 'COD',
      provider: 'MOCK',
      amountPaisa: dto.amountPaisa,
      status: 'PENDING',
    });
  }

  @Get(':id')
  get(@Param('id') id: string, @CurrentUser() user: AuthPrincipal) {
    return this.payments
      .findOne({ _id: id, userId: new Types.ObjectId(user.sub) })
      .lean();
  }
}

@ApiTags('Admin')
@Controller('admin/payments')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class AdminPaymentsController {
  constructor(
    @InjectModel(Payment.name)
    private readonly payments: Model<PaymentDocument>,
  ) {}

  @Get()
  @Permissions('payments.manage')
  list() {
    return this.payments
      .find()
      .populate('orderId', 'number status')
      .populate('userId', 'name businessName phone')
      .sort({ createdAt: -1 })
      .lean();
  }
}
