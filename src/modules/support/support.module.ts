import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  SupportTicket,
  SupportTicketSchema,
} from './schemas/support.schema.js';
import { Staff, StaffSchema } from '../staff/schemas/staff.schema.js';
import {
  AppSupportController,
  AdminSupportController,
} from './support.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SupportTicket.name, schema: SupportTicketSchema },
      { name: Staff.name, schema: StaffSchema },
    ]),
  ],
  controllers: [AppSupportController, AdminSupportController],
})
export class SupportModule {}
