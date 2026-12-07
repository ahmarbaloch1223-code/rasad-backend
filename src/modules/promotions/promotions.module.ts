import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PromoCode, PromoCodeSchema } from './schemas/promo.schema.js';
import {
  AppPromotionsController,
  AdminPromotionsController,
} from './promotions.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PromoCode.name, schema: PromoCodeSchema },
    ]),
  ],
  controllers: [AppPromotionsController, AdminPromotionsController],
})
export class PromotionsModule {}
