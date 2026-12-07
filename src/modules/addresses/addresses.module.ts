import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AddressesController } from './addresses.controller.js';
import { AddressesService } from './addresses.service.js';
import {
  CustomerAddress,
  CustomerAddressSchema,
} from './schemas/address.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CustomerAddress.name, schema: CustomerAddressSchema },
    ]),
  ],
  controllers: [AddressesController],
  providers: [AddressesService],
  exports: [AddressesService],
})
export class AddressesModule {}
