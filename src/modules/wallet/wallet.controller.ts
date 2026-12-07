import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AppAudienceGuard } from '../../common/guards/audience.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthPrincipal } from '../../common/decorators/current-user.decorator.js';
import { WalletService } from './wallet.service.js';

@ApiTags('App')
@Controller('app/wallet')
@UseGuards(JwtAuthGuard, AppAudienceGuard)
@ApiBearerAuth()
export class WalletController {
  constructor(private readonly wallet: WalletService) {}
  @Get('summary') summary(@CurrentUser() user: AuthPrincipal) {
    return this.wallet.summary(user.sub);
  }
  @Get('transactions') transactions(@CurrentUser() user: AuthPrincipal) {
    return this.wallet.transactions(user.sub);
  }
  @Post('top-up') topUp(
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: { amountPaisa: number; idempotencyKey: string },
  ) {
    return this.wallet.post(
      user.sub,
      'TOP_UP',
      dto.amountPaisa,
      dto.idempotencyKey,
    );
  }
}
