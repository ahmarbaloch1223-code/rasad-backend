import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  RasadOrder,
  OrderSchema,
  OrderTimeline,
  OrderTimelineSchema,
} from './schemas/order.schema.js';
import { Cart, CartSchema } from '../cart/schemas/cart.schema.js';
import { Product, ProductSchema } from '../products/schemas/product.schema.js';
import {
  Inventory,
  InventorySchema,
} from '../inventory/schemas/inventory.schema.js';
import { PromoCode, PromoCodeSchema } from '../promotions/schemas/promo.schema.js';
import { OrdersService } from './orders.service.js';
import {
  AppOrdersController,
  AdminOrdersController,
} from './orders.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: RasadOrder.name, schema: OrderSchema },
      { name: OrderTimeline.name, schema: OrderTimelineSchema },
      { name: Cart.name, schema: CartSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Inventory.name, schema: InventorySchema },
      { name: PromoCode.name, schema: PromoCodeSchema },
    ]),
  ],
  controllers: [AppOrdersController, AdminOrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
