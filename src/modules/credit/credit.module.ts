import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  CreditLimit,
  CreditLimitSchema,
  CreditLedger,
  CreditLedgerSchema,
} from './schemas/credit.schema.js';
import { CreditService } from './credit.service.js';
import {
  AppCreditController,
  AdminCreditController,
} from './credit.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CreditLimit.name, schema: CreditLimitSchema },
      { name: CreditLedger.name, schema: CreditLedgerSchema },
    ]),
  ],
  controllers: [AppCreditController, AdminCreditController],
  providers: [CreditService],
  exports: [CreditService],
})
export class CreditModule {}
