import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RasadOrder, OrderSchema } from '../orders/schemas/order.schema.js';
import { Product, ProductSchema } from '../products/schemas/product.schema.js';
import {
  Inventory,
  InventorySchema,
} from '../inventory/schemas/inventory.schema.js';
import { ReportsController } from './reports.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: RasadOrder.name, schema: OrderSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Inventory.name, schema: InventorySchema },
    ]),
  ],
  controllers: [ReportsController],
})
export class ReportsModule {}
