import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from './schemas/product.schema.js';
import {
  AppProductsController,
  AdminProductsController,
} from './products.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]),
  ],
  controllers: [AppProductsController, AdminProductsController],
})
export class ProductsModule {}
