import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { WalletLedger, WalletLedgerSchema } from './schemas/wallet.schema.js';
import { WalletService } from './wallet.service.js';
import { WalletController } from './wallet.controller.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: WalletLedger.name, schema: WalletLedgerSchema },
    ]),
  ],
  controllers: [WalletController],
  providers: [WalletService],
  exports: [WalletService],
})
export class WalletModule {}
