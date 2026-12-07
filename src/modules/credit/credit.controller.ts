import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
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
import { CreditService } from './credit.service.js';

@ApiTags('App')
@Controller('app/credit')
@UseGuards(JwtAuthGuard, AppAudienceGuard)
@ApiBearerAuth()
export class AppCreditController {
  constructor(private readonly credit: CreditService) {}
  @Get('summary') summary(@CurrentUser() user: AuthPrincipal) {
    return this.credit.summary(user.sub);
  }
  @Get('ledger') ledger(@CurrentUser() user: AuthPrincipal) {
    return this.credit.ledgerFor(user.sub);
  }
  @Post('repay') repay(
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: { amountPaisa: number; idempotencyKey: string },
  ) {
    return this.credit.repay(user.sub, dto.amountPaisa, dto.idempotencyKey);
  }
}

@ApiTags('Admin')
@Controller('admin/credit')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class AdminCreditController {
  constructor(private readonly credit: CreditService) {}
  @Patch(':userId/limit') @Permissions('payments.manage') setLimit(
    @Param('userId') userId: string,
    @Body() dto: { limitPaisa: number },
  ) {
    return this.credit.setLimit(userId, dto.limitPaisa);
  }
  @Get(':userId/ledger') @Permissions('payments.manage') ledger(
    @Param('userId') userId: string,
  ) {
    return this.credit.ledgerFor(userId);
  }
}
