import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RasadSettings, SettingsSchema } from './schemas/settings.schema.js';
import {
  AuditLog,
  AuditLogSchema,
} from '../audit-logs/schemas/audit-log.schema.js';
import { SettingsController } from './settings.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: RasadSettings.name, schema: SettingsSchema },
      { name: AuditLog.name, schema: AuditLogSchema },
    ]),
  ],
  controllers: [SettingsController],
})
export class SettingsModule {}
