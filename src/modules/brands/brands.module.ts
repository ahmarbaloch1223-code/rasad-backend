import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Brand, BrandSchema } from './schemas/brand.schema.js';
import {
  AppBrandsController,
  AdminBrandsController,
} from './brands.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([{ name: Brand.name, schema: BrandSchema }]),
  ],
  controllers: [AppBrandsController, AdminBrandsController],
})
export class BrandsModule {}
