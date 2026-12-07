import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Staff, StaffSchema } from './schemas/staff.schema.js';
import { Role, RoleSchema } from './schemas/role.schema.js';
import { StaffController, RolesController } from './staff.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Staff.name, schema: StaffSchema },
      { name: Role.name, schema: RoleSchema },
    ]),
  ],
  controllers: [StaffController, RolesController],
})
export class StaffModule {}
