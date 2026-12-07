import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Rider, RiderSchema } from './schemas/rider.schema.js';
import { RidersController } from './riders.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([{ name: Rider.name, schema: RiderSchema }]),
  ],
  controllers: [RidersController],
})
export class RidersModule {}
