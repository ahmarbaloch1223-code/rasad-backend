import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  NotificationCampaign,
  NotificationSchema,
  NotificationInbox,
  NotificationInboxSchema,
} from './schemas/notification.schema.js';
import {
  AppNotificationsController,
  AdminNotificationsController,
} from './notifications.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: NotificationCampaign.name, schema: NotificationSchema },
      { name: NotificationInbox.name, schema: NotificationInboxSchema },
    ]),
  ],
  controllers: [AppNotificationsController, AdminNotificationsController],
})
export class NotificationsModule {}
