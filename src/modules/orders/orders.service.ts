import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import mongoose, { Model, Types } from 'mongoose';
import {
  RasadOrder,
  OrderDocument,
  OrderTimeline,
} from './schemas/order.schema.js';
import { Cart, CartDocument } from '../cart/schemas/cart.schema.js';
import {
  Product,
  ProductDocument,
} from '../products/schemas/product.schema.js';
import {
  Inventory,
  InventoryDocument,
} from '../inventory/schemas/inventory.schema.js';
import { PromoCode, PromoCodeDocument } from '../promotions/schemas/promo.schema.js';
import { canTransition, OrderStatus } from './order-state.js';

interface PlaceOrderInput {
  addressSnapshot: {
    name: string;
    phone: string;
    line1: string;
    city: string;
  };
  paymentMethod: 'COD';
  idempotencyKey: string;
  promoCode?: string;
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectConnection() private readonly connection: mongoose.Connection,
    @InjectModel(RasadOrder.name) private readonly orders: Model<OrderDocument>,
    @InjectModel(OrderTimeline.name)
    private readonly timelines: Model<Model<OrderTimeline> & OrderTimeline>,
    @InjectModel(Cart.name) private readonly carts: Model<CartDocument>,
    @InjectModel(Product.name)
    private readonly products: Model<ProductDocument>,
    @InjectModel(Inventory.name)
    private readonly inventories: Model<InventoryDocument>,
    @InjectModel(PromoCode.name)
    private readonly promotions: Model<PromoCodeDocument>,
  ) {}

  async place(userId: string, input: PlaceOrderInput): Promise<RasadOrder> {
    const existing = await this.orders.findOne({
      idempotencyKey: input.idempotencyKey,
      userId: new Types.ObjectId(userId),
    });
    if (existing) return existing;

    const session = await this.connection.startSession();
    try {
      let created: RasadOrder | undefined;
      await session.withTransaction(async () => {
        const cart = await this.carts
          .findOne({ userId: new Types.ObjectId(userId) })
          .session(session);
        if (!cart?.items.length) throw new BadRequestException('Cart is empty');

        const orderItems: Array<{
          productId: Types.ObjectId;
          productName: string;
          variantId?: string;
          quantity: number;
          unitPricePaisa: number;
          taxPaisa: number;
          inventoryVariantId: string;
          inventoryQuantity: number;
          categoryId: Types.ObjectId;
          taxPercent: number;
        }> = [];
        let subtotalPaisa = 0;
        let taxPaisa = 0;

        for (const item of cart.items) {
          const product = await this.products
            .findById(item.productId)
            .session(session);
          if (!product || product.status !== 'ACTIVE')
            throw new BadRequestException('A cart item is unavailable');

          let unitPricePaisa = product.pricePaisa;
          let multiplier = 1;
          if (item.variantId !== 'single') {
            const variant = product.variants.find(
              (candidate) => candidate.id === item.variantId,
            );
            if (!variant)
              throw new BadRequestException('Invalid product variant');
            unitPricePaisa = variant.pricePaisa;
            multiplier = variant.multiplier;
          }

          const quantityPaisa = unitPricePaisa * item.quantity;
          const itemTaxPaisa = Math.round(
            (quantityPaisa * product.taxPercent) / 100,
          );
          subtotalPaisa += quantityPaisa;
          taxPaisa += itemTaxPaisa;
          let inventoryVariantId = item.variantId ?? 'single';
          let inventory = await this.inventories
            .findOne({ productId: product._id, variantId: inventoryVariantId })
            .session(session);
          if (!inventory && inventoryVariantId !== 'single') {
            inventoryVariantId = 'single';
            inventory = await this.inventories
              .findOne({ productId: product._id, variantId: inventoryVariantId })
              .session(session);
          }
          if (!inventory)
            throw new BadRequestException(`No inventory for ${product.name}`);
          const inventoryQuantity =
            inventoryVariantId === 'single' ? item.quantity * multiplier : item.quantity;
          const available = inventory.onHand - inventory.reserved;
          if (available < inventoryQuantity)
            throw new ConflictException(
              `Insufficient stock for ${product.name}`,
            );
          inventory.reserved += inventoryQuantity;
          await inventory.save({ session });

          orderItems.push({
            productId: product._id,
            productName: product.name,
            variantId: item.variantId,
            quantity: item.quantity,
            unitPricePaisa,
            taxPaisa: itemTaxPaisa,
            inventoryVariantId,
            inventoryQuantity,
            categoryId: product.categoryId,
            taxPercent: product.taxPercent,
          });
        }

        const deliveryPaisa = subtotalPaisa > 500000 ? 0 : 35000;
        let discountPaisa = 0;
        let appliedPromoCode: string | undefined;
        if (input.promoCode?.trim()) {
          const code = input.promoCode.trim().toUpperCase();
          const now = new Date();
          const promotion = await this.promotions
            .findOne({
              code,
              status: 'ACTIVE',
              startsAt: { $lte: now },
              endsAt: { $gte: now },
            })
            .session(session);
          if (!promotion)
            throw new BadRequestException('Promo code is invalid or inactive');
          if (subtotalPaisa < promotion.minimumOrderPaisa)
            throw new BadRequestException('Order does not meet the promo minimum');

          const priorUses = promotion.perUserLimit
            ? await this.orders
                .countDocuments({
                  userId: new Types.ObjectId(userId),
                  promoCode: code,
                })
                .session(session)
            : 0;
          if (promotion.perUserLimit && priorUses >= promotion.perUserLimit)
            throw new ConflictException('Promo code usage limit reached for this customer');
          if (promotion.usageLimit && promotion.usageCount >= promotion.usageLimit)
            throw new ConflictException('Promo code usage limit reached');

          const eligibleItems = orderItems.filter(
            (item) =>
              !promotion.categoryIds.length ||
              promotion.categoryIds.some((categoryId) =>
                categoryId.equals(item.categoryId),
              ),
          );
          const eligibleSubtotalPaisa = eligibleItems.reduce(
            (sum, item) => sum + item.unitPricePaisa * item.quantity,
            0,
          );
          if (promotion.type !== 'FREE_DELIVERY' && eligibleSubtotalPaisa <= 0)
            throw new BadRequestException('Promo code does not apply to cart items');

          if (promotion.type === 'PERCENT') {
            discountPaisa = Math.round(
              (eligibleSubtotalPaisa * promotion.value) / 100,
            );
          } else if (promotion.type === 'FIXED') {
            discountPaisa = Math.min(promotion.value, eligibleSubtotalPaisa);
          } else {
            discountPaisa = deliveryPaisa;
          }

          if (promotion.type !== 'FREE_DELIVERY' && discountPaisa > 0) {
            let remainingDiscount = discountPaisa;
            eligibleItems.forEach((item, index) => {
              const lineSubtotal = item.unitPricePaisa * item.quantity;
              const itemDiscount =
                index === eligibleItems.length - 1
                  ? remainingDiscount
                  : Math.floor((discountPaisa * lineSubtotal) / eligibleSubtotalPaisa);
              remainingDiscount -= itemDiscount;
              item.taxPaisa = Math.round(
                ((lineSubtotal - itemDiscount) * item.taxPercent) / 100,
              );
            });
            taxPaisa = orderItems.reduce((sum, item) => sum + item.taxPaisa, 0);
          }

          const updatedPromo = await this.promotions.updateOne(
            {
              _id: promotion._id,
              ...(promotion.usageLimit ? { usageCount: { $lt: promotion.usageLimit } } : {}),
            },
            { $inc: { usageCount: 1 } },
            { session },
          );
          if (!updatedPromo.modifiedCount)
            throw new ConflictException('Promo code usage limit reached');
          appliedPromoCode = code;
        }
        const totalPaisa = Math.max(
          0,
          subtotalPaisa + taxPaisa + deliveryPaisa - discountPaisa,
        );
        const number = `RS-${Date.now().toString().slice(-8)}`;
        const persistedOrderItems = orderItems.map(
          ({ categoryId: _categoryId, taxPercent: _taxPercent, ...item }) => item,
        );
        const [order] = await this.orders.create(
          [
            {
              number,
              userId: new Types.ObjectId(userId),
              addressSnapshot: input.addressSnapshot,
              items: persistedOrderItems,
              status: 'NEW',
              subtotalPaisa,
              discountPaisa,
              deliveryPaisa,
              taxPaisa,
              totalPaisa,
              paymentMethod: input.paymentMethod,
              idempotencyKey: input.idempotencyKey,
              promoCode: appliedPromoCode,
            },
          ],
          { session },
        );
        await this.timelines.create(
          [
            {
              orderId: order._id,
              status: 'NEW',
              actorType: 'APP',
              actorId: new Types.ObjectId(userId),
              note: 'Order placed',
            },
          ],
          { session },
        );
        await this.carts.updateOne(
          { _id: cart._id },
          { $set: { items: [] } },
          { session },
        );
        created = order;
      });
      if (!created)
        throw new ConflictException('Order transaction did not complete');
      return created;
    } finally {
      await session.endSession();
    }
  }

  listAll() {
    return this.orders
      .find()
      .populate('userId', 'name businessName phone')
      .sort({ createdAt: -1 })
      .lean();
  }

  listForUser(userId: string) {
    return this.orders
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .lean();
  }

  async getForUser(userId: string, id: string) {
    const order = await this.orders
      .findOne({ _id: id, userId: new Types.ObjectId(userId) })
      .lean();
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async timelineForUser(userId: string, id: string) {
    const order = await this.orders.findOne({
      _id: id,
      userId: new Types.ObjectId(userId),
    });
    if (!order) throw new NotFoundException('Order not found');
    return this.timelines
      .find({ orderId: order._id })
      .sort({ createdAt: 1 })
      .lean();
  }

  async transition(
    id: string,
    to: OrderStatus,
    actorType: 'APP' | 'ADMIN' | 'SYSTEM',
    actorId: string,
    note?: string,
  ) {
    const order = await this.orders.findById(id);
    if (!order) throw new NotFoundException('Order not found');
    if (!canTransition(order.status, to))
      throw new ConflictException(`Cannot transition ${order.status} to ${to}`);

    if (to === 'CANCELLED') {
      for (const item of order.items) {
        const inventory = await this.inventories.findOne({
          productId: item.productId,
          variantId: item.inventoryVariantId ?? item.variantId,
        });
        if (inventory) {
          inventory.reserved = Math.max(
            0,
            inventory.reserved - (item.inventoryQuantity ?? item.quantity),
          );
          await inventory.save();
        }
      }
    }

    if (to === 'OUT_FOR_DELIVERY') {
      for (const item of order.items) {
        const inventory = await this.inventories.findOne({
          productId: item.productId,
          variantId: item.inventoryVariantId ?? item.variantId,
        });
        if (!inventory)
          throw new ConflictException('Inventory missing during dispatch');
        const inventoryQuantity = item.inventoryQuantity ?? item.quantity;
        if (inventory.reserved < inventoryQuantity)
          throw new ConflictException('Reserved stock is insufficient');
        inventory.reserved -= inventoryQuantity;
        inventory.onHand -= inventoryQuantity;
        if (inventory.onHand < 0)
          throw new ConflictException('Dispatch would create negative stock');
        await inventory.save();
      }
    }

    order.status = to;
    await order.save();
    await this.timelines.create({
      orderId: order._id,
      status: to,
      actorType,
      actorId: new Types.ObjectId(actorId),
      note,
    });
    return order;
  }

  async reorder(userId: string, id: string): Promise<CartDocument> {
    const order = await this.orders.findOne({
      _id: id,
      userId: new Types.ObjectId(userId),
    });
    if (!order) throw new NotFoundException('Order not found');
    const items = order.items.map((item) => ({
      productId: item.productId,
      variantId: item.variantId ?? 'single',
      quantity: item.quantity,
    }));
    return this.carts.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { $set: { items } },
      { new: true, upsert: true },
    );
  }

  async cancelForUser(userId: string, id: string) {
    const order = await this.orders.findOne({
      _id: id,
      userId: new Types.ObjectId(userId),
    });
    if (!order) throw new NotFoundException('Order not found');
    if (!['NEW', 'CONFIRMED'].includes(order.status))
      throw new ConflictException('Order can no longer be cancelled');
    return this.transition(
      id,
      'CANCELLED',
      'APP',
      userId,
      'Cancelled by customer',
    );
  }
}
