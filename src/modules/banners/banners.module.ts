import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Banner, BannerSchema } from './schemas/banner.schema.js';
import {
  AppBannersController,
  AdminBannersController,
} from './banners.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([{ name: Banner.name, schema: BannerSchema }]),
  ],
  controllers: [AppBannersController, AdminBannersController],
})
export class BannersModule {}
