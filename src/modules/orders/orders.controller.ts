import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import {
  AppAudienceGuard,
  AdminAudienceGuard,
} from '../../common/guards/audience.guard.js';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthPrincipal } from '../../common/decorators/current-user.decorator.js';
import { OrdersService } from './orders.service.js';
import { OrderStatus } from './order-state.js';
import { PlaceOrderDto } from './dto/place-order.dto.js';

@ApiTags('App')
@Controller('app/orders')
@UseGuards(JwtAuthGuard, AppAudienceGuard)
@ApiBearerAuth()
export class AppOrdersController {
  constructor(
    private readonly orders: OrdersService,
  ) {}

  @Post() place(
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: PlaceOrderDto,
  ) {
    return this.orders.place(user.sub, dto);
  }

  @Get() list(@CurrentUser() user: AuthPrincipal) {
    return this.orders.listForUser(user.sub);
  }
  @Get(':id') get(@CurrentUser() user: AuthPrincipal, @Param('id') id: string) {
    return this.orders.getForUser(user.sub, id);
  }
  @Post(':id/cancel') cancel(
    @CurrentUser() user: AuthPrincipal,
    @Param('id') id: string,
  ) {
    return this.orders.cancelForUser(user.sub, id);
  }
  @Post(':id/reorder') reorder(
    @CurrentUser() user: AuthPrincipal,
    @Param('id') id: string,
  ) {
    return this.orders.reorder(user.sub, id);
  }

  @Get(':id/timeline') timeline(
    @CurrentUser() user: AuthPrincipal,
    @Param('id') id: string,
  ) {
    return this.orders.timelineForUser(user.sub, id);
  }
}

@ApiTags('Admin')
@Controller('admin/orders')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class AdminOrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get() @Permissions('orders.manage') list() {
    return this.orders.listAll();
  }
  @Post(':id/transition') @Permissions('orders.manage') transition(
    @Param('id') id: string,
    @Body() dto: { status: OrderStatus; note?: string },
    @CurrentUser() user: AuthPrincipal,
  ) {
    return this.orders.transition(id, dto.status, 'ADMIN', user.sub, dto.note);
  }
  @Post(':id/cancel') @Permissions('orders.manage') cancel(
    @Param('id') id: string,
    @CurrentUser() user: AuthPrincipal,
  ) {
    return this.orders.transition(
      id,
      'CANCELLED',
      'ADMIN',
      user.sub,
      'Cancelled by operations',
    );
  }
}
