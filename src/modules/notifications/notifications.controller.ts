import {
  Body,
  Controller,
  Get,
  NotFoundException,
  NotImplementedException,
  Param,
  Patch,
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
import {
  NotificationCampaign,
  NotificationDocument,
  NotificationInbox,
  NotificationInboxDocument,
} from './schemas/notification.schema.js';
import { CreateNotificationCampaignDto } from './dto/create-notification-campaign.dto.js';

@ApiTags('App')
@Controller('app/notifications')
@UseGuards(JwtAuthGuard, AppAudienceGuard)
@ApiBearerAuth()
export class AppNotificationsController {
  constructor(
    @InjectModel(NotificationInbox.name)
    private readonly inbox: Model<NotificationInboxDocument>,
  ) {}
  @Get() list(@CurrentUser() user: AuthPrincipal) {
    return this.inbox
      .find({ userId: new Types.ObjectId(user.sub) })
      .sort({ createdAt: -1 })
      .lean();
  }
  @Patch(':id/read') read(
    @Param('id') id: string,
    @CurrentUser() user: AuthPrincipal,
  ) {
    return this.inbox
      .findOneAndUpdate(
        { _id: id, userId: new Types.ObjectId(user.sub) },
        { readAt: new Date() },
        { new: true },
      )
      .orFail(new NotFoundException('Notification not found'));
  }
  @Post('read-all') readAll(@CurrentUser() user: AuthPrincipal) {
    return this.inbox.updateMany(
      { userId: new Types.ObjectId(user.sub), readAt: { $exists: false } },
      { readAt: new Date() },
    );
  }
}

@ApiTags('Admin')
@Controller('admin/notifications')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class AdminNotificationsController {
  constructor(
    @InjectModel(NotificationCampaign.name)
    private readonly campaigns: Model<NotificationDocument>,
  ) {}
  @Get()
  @Permissions('orders.manage')
  list() {
    return this.campaigns.find().sort({ createdAt: -1 }).lean();
  }

  @Post()
  @Permissions('orders.manage')
  async create(
    @Body() dto: CreateNotificationCampaignDto,
  ) {
    return this.campaigns.create({
      title: dto.title.trim(),
      body: dto.body.trim(),
      channel: dto.channel,
      audience: {},
      status: 'DRAFT',
      recipientCount: 0,
    });
  }
  @Post(':id/send') @Permissions('orders.manage') async send() {
    throw new NotImplementedException(
      'Campaign delivery is unavailable until a production notification provider and audience targeting are configured',
    );
  }
}
