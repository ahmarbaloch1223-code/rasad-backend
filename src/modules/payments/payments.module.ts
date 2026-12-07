import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Payment, PaymentSchema } from './schemas/payment.schema.js';
import {
  AppPaymentsController,
  AdminPaymentsController,
} from './payments.controller.js';
import { RasadOrder, OrderSchema } from '../orders/schemas/order.schema.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Payment.name, schema: PaymentSchema },
      { name: RasadOrder.name, schema: OrderSchema },
    ]),
  ],
  controllers: [AppPaymentsController, AdminPaymentsController],
})
export class PaymentsModule {}
