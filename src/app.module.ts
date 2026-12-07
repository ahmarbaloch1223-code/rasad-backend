import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import configuration from './config/configuration.js';
import { envValidationSchema } from './config/env.validation.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { HealthModule } from './health/health.module.js';
import { RidersModule } from './modules/riders/riders.module.js';
import { DeliveriesModule } from './modules/deliveries/deliveries.module.js';
import { OrdersModule } from './modules/orders/orders.module.js';
import { CartModule } from './modules/cart/cart.module.js';
import { PaymentsModule } from './modules/payments/payments.module.js';
import { WalletModule } from './modules/wallet/wallet.module.js';
import { CreditModule } from './modules/credit/credit.module.js';
import { InvoicesModule } from './modules/invoices/invoices.module.js';
import { PromotionsModule } from './modules/promotions/promotions.module.js';
import { BannersModule } from './modules/banners/banners.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { RequestContextMiddleware } from './common/middleware/request-context.middleware.js';
import { NoSqlSanitizerMiddleware } from './common/middleware/nosql-sanitizer.middleware.js';
import { SupportModule } from './modules/support/support.module.js';
import { ReportsModule } from './modules/reports/reports.module.js';
import { SettingsModule } from './modules/settings/settings.module.js';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { StaffModule } from './modules/staff/staff.module.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { BrandsModule } from './modules/brands/brands.module.js';
import { ProductsModule } from './modules/products/products.module.js';
import { WarehousesModule } from './modules/warehouses/warehouses.module.js';
import { InventoryModule } from './modules/inventory/inventory.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { AddressesModule } from './modules/addresses/addresses.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema: envValidationSchema,
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGODB_URI'),
        serverSelectionTimeoutMS: 5000,
      }),
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    ScheduleModule.forRoot(),
    HealthModule,
    AuthModule,
    StaffModule,
    CategoriesModule,
    BrandsModule,
    ProductsModule,
    WarehousesModule,
    InventoryModule,
    UsersModule,
    AddressesModule,
    CartModule,
    OrdersModule,
    DeliveriesModule,
    RidersModule,
    PaymentsModule,
    WalletModule,
    CreditModule,
    InvoicesModule,
    PromotionsModule,
    BannersModule,
    NotificationsModule,
    SupportModule,
    ReportsModule,
    SettingsModule,
    AuditLogsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    RequestContextMiddleware,
    NoSqlSanitizerMiddleware,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(RequestContextMiddleware, NoSqlSanitizerMiddleware)
      .forRoutes('*');
  }
}
