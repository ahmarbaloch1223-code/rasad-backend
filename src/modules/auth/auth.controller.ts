import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import {
  AppAudienceGuard,
  AdminAudienceGuard,
} from '../../common/guards/audience.guard.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthPrincipal } from '../../common/decorators/current-user.decorator.js';
import { AuthService } from './auth.service.js';
import {
  AppLoginDto,
  AppRegisterDto,
  AdminLoginDto,
  ChangeAdminPasswordDto,
  ForgotPasswordDto,
  RefreshDto,
  RegisterDto,
  ResetPasswordDto,
  UpdateAdminProfileDto,
} from './dto/auth.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/schemas/user.schema.js';

@ApiTags('App')
@Controller('app/auth')
export class AppAuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('register')
  register(@Body() dto: AppRegisterDto) {
    return this.auth.appRegister(dto);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  login(@Body() dto: AppLoginDto) {
    return this.auth.appLogin(dto.identifier, dto.password);
  }

  @Public()
  @Post('refresh')
  refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto.refreshToken);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard, AppAudienceGuard)
  @ApiBearerAuth()
  logout(@Body() dto: RefreshDto) {
    return this.auth.logout(dto.refreshToken);
  }
}

@ApiTags('Admin')
@Controller('admin/auth')
export class AdminAuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  login(@Body() dto: AdminLoginDto) {
    return this.auth.adminLogin(dto.email, dto.password);
  }

  @Public()
  @Post('refresh')
  refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto.refreshToken);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard, AdminAudienceGuard)
  @ApiBearerAuth()
  logout(@Body() dto: RefreshDto) {
    return this.auth.logout(dto.refreshToken);
  }

  @Public()
  @Post('forgot-password')
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.auth.requestPasswordReset(dto.email);
  }

  @Public()
  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.auth.resetPassword(dto.token, dto.password);
  }
}

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminAudienceGuard)
export class AdminAccountController {
  constructor(private readonly auth: AuthService) {}

  @Get('me')
  @ApiBearerAuth()
  me(@CurrentUser() user: AuthPrincipal) {
    return this.auth.getAdminProfile(user.sub);
  }

  @Post('me/profile')
  @ApiBearerAuth()
  updateProfile(
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: UpdateAdminProfileDto,
  ) {
    return this.auth.updateAdminProfile(user.sub, dto.name);
  }

  @Post('me/change-password')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiBearerAuth()
  changePassword(
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: ChangeAdminPasswordDto,
  ) {
    return this.auth.changeAdminPassword(
      user.sub,
      user.sessionId,
      dto.currentPassword,
      dto.newPassword,
    );
  }

  @Get('me/sessions')
  @ApiBearerAuth()
  sessions(@CurrentUser() user: AuthPrincipal) {
    return this.auth.listSessions(user.sub, 'admin');
  }

  @Delete('me/sessions/:sessionId')
  @ApiBearerAuth()
  revokeSession(
    @CurrentUser() user: AuthPrincipal,
    @Param('sessionId') sessionId: string,
  ) {
    return this.auth.revokeSession(user.sub, 'admin', sessionId);
  }
}

@ApiTags('App')
@Controller('app')
@UseGuards(JwtAuthGuard, AppAudienceGuard)
export class AppAccountController {
  constructor(
    private readonly auth: AuthService,
    @InjectModel(User.name) private readonly users: Model<UserDocument>,
  ) {}

  @Get('me')
  @ApiBearerAuth()
  me(@CurrentUser() user: AuthPrincipal) {
    return this.users.findById(user.sub).lean();
  }

  @Post('me/profile')
  @ApiBearerAuth()
  profile(@CurrentUser() user: AuthPrincipal, @Body() dto: RegisterDto) {
    return this.auth.completeProfile(user.sub, dto);
  }

  @Post('me/push-token')
  @ApiBearerAuth()
  pushToken(
    @CurrentUser() user: AuthPrincipal,
    @Body() body: { pushToken: string },
  ) {
    return this.auth.pushToken(user.sub, body.pushToken);
  }

  @Get('me/sessions')
  @ApiBearerAuth()
  sessions(@CurrentUser() user: AuthPrincipal) {
    return this.auth.listSessions(user.sub, 'app');
  }

  @Delete('me/sessions/:sessionId')
  @ApiBearerAuth()
  deleteSession(@Param('sessionId') _sessionId: string) {
    return { revoked: true };
  }
}
