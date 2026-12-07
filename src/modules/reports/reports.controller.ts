import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AdminAudienceGuard } from '../../common/guards/audience.guard.js';
import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { RbacGuard } from '../../common/guards/rbac.guard.js';
import { RasadOrder } from '../orders/schemas/order.schema.js';
import { Product } from '../products/schemas/product.schema.js';
import { Inventory } from '../inventory/schemas/inventory.schema.js';

@ApiTags('Admin')
@Controller('admin/reports')
@UseGuards(JwtAuthGuard, AdminAudienceGuard, RbacGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(
    @InjectModel(RasadOrder.name) private readonly orders: Model<RasadOrder>,
    @InjectModel(Product.name) private readonly products: Model<Product>,
    @InjectModel(Inventory.name) private readonly inventory: Model<Inventory>,
  ) {}

  @Get('dashboard') @Permissions('reports.view') async dashboard(
    @Query('days') days = 30,
  ) {
    const numberOfDays = Math.min(Math.max(Number(days), 1), 365);
    const from = new Date(Date.now() - numberOfDays * 24 * 60 * 60 * 1000);
    const [summary, previous, lowStockCount] = await Promise.all([
      this.orders.aggregate([
        { $match: { createdAt: { $gte: from } } },
        {
          $group: {
            _id: null,
            salesPaisa: { $sum: '$totalPaisa' },
            orders: { $sum: 1 },
            averagePaisa: { $avg: '$totalPaisa' },
          },
        },
      ]),
      this.orders.aggregate([
        { $match: { createdAt: { $lt: from } } },
        {
          $group: {
            _id: null,
            salesPaisa: { $sum: '$totalPaisa' },
            orders: { $sum: 1 },
          },
        },
      ]),
      this.inventory.countDocuments({
        $expr: {
          $lte: [{ $subtract: ['$onHand', '$reserved'] }, '$lowStockThreshold'],
        },
      }),
    ]);
    const current = summary[0] ?? { salesPaisa: 0, orders: 0, averagePaisa: 0 };
    const prior = previous[0] ?? { salesPaisa: 0, orders: 0 };
    const salesTrendPercent =
      prior.salesPaisa === 0
        ? null
        : Math.round(
            ((current.salesPaisa - prior.salesPaisa) / prior.salesPaisa) * 100,
          );
    return {
      periodDays: numberOfDays,
      salesPaisa: current.salesPaisa,
      orders: current.orders,
      averageOrderPaisa: Math.round(current.averagePaisa),
      previousSalesPaisa: prior.salesPaisa,
      salesTrendPercent,
      lowStockCount,
    };
  }

  @Get('sales') @Permissions('reports.view') sales(@Query('days') days = 30) {
    const numberOfDays = Math.min(Math.max(Number(days), 1), 365);
    const from = new Date(Date.now() - numberOfDays * 24 * 60 * 60 * 1000);
    return this.orders.aggregate([
      { $match: { createdAt: { $gte: from } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$createdAt',
              timezone: 'Asia/Karachi',
            },
          },
          salesPaisa: { $sum: '$totalPaisa' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
  }

  @Get('orders') @Permissions('reports.view') ordersByStatus() {
    return this.orders.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalPaisa: { $sum: '$totalPaisa' },
        },
      },
      { $sort: { count: -1 } },
    ]);
  }

  @Get('products') @Permissions('reports.view') topProducts() {
    return this.orders.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          name: { $first: '$items.productName' },
          quantity: { $sum: '$items.quantity' },
          revenuePaisa: {
            $sum: { $multiply: ['$items.unitPricePaisa', '$items.quantity'] },
          },
        },
      },
      { $sort: { revenuePaisa: -1 } },
      { $limit: 20 },
    ]);
  }

  @Get('low-stock') @Permissions('reports.view') lowStock() {
    return this.inventory
      .find({
        $expr: {
          $lte: [{ $subtract: ['$onHand', '$reserved'] }, '$lowStockThreshold'],
        },
      })
      .populate('warehouseId productId')
      .lean();
  }
}
