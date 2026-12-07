import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Inventory, InventoryDocument } from './schemas/inventory.schema.js';
import {
  StockMovement,
  StockMovementDocument,
} from './schemas/stock-movement.schema.js';

export type MovementType =
  'RECEIVE' | 'ADJUST' | 'RESERVE' | 'RELEASE' | 'SALE' | 'RETURN';

@Injectable()
export class InventoryService {
  constructor(
    @InjectModel(Inventory.name)
    private readonly inventories: Model<InventoryDocument>,
    @InjectModel(StockMovement.name)
    private readonly movements: Model<StockMovementDocument>,
  ) {}

  async move(input: {
    warehouseId: string;
    productId: string;
    variantId?: string;
    type: MovementType;
    quantity: number;
    reason: string;
    reference?: string;
    actorId: string;
  }): Promise<InventoryDocument> {
    if (
      !Number.isInteger(input.quantity) ||
      (input.quantity === 0 && input.type !== 'ADJUST')
    )
      throw new BadRequestException(
        'Quantity must be an integer; only stock adjustments may set it to zero',
      );

    const key = {
      warehouseId: new Types.ObjectId(input.warehouseId),
      productId: new Types.ObjectId(input.productId),
      variantId: input.variantId,
    };
    const record = await this.inventories.findOne(key);
    if (!record && input.type !== 'RECEIVE')
      throw new NotFoundException('Inventory record not found');

    const inventory =
      record ??
      (await this.inventories.create({
        ...key,
        onHand: 0,
        reserved: 0,
        lowStockThreshold: 0,
      }));
    if (input.type === 'RECEIVE' || input.type === 'RETURN')
      inventory.onHand += Math.abs(input.quantity);
    else if (input.type === 'ADJUST') inventory.onHand = input.quantity;
    else if (input.type === 'RESERVE')
      inventory.reserved += Math.abs(input.quantity);
    else if (input.type === 'RELEASE')
      inventory.reserved = Math.max(
        0,
        inventory.reserved - Math.abs(input.quantity),
      );
    else if (input.type === 'SALE') {
      const quantity = Math.abs(input.quantity);
      if (inventory.reserved < quantity)
        throw new BadRequestException('Reserved stock is insufficient');
      inventory.reserved -= quantity;
      inventory.onHand -= quantity;
    }

    if (inventory.onHand < 0)
      throw new BadRequestException('Stock cannot be negative');
    if (inventory.reserved < 0)
      throw new BadRequestException('Reserved stock cannot be negative');
    if (inventory.reserved > inventory.onHand)
      throw new BadRequestException(
        'Reserved stock cannot exceed on-hand stock',
      );

    await inventory.save();
    await this.movements.create({
      ...input,
      warehouseId: key.warehouseId,
      productId: key.productId,
      actorId: new Types.ObjectId(input.actorId),
    });
    return inventory;
  }

  lowStock() {
    return this.inventories
      .find({
        $expr: {
          $lte: [{ $subtract: ['$onHand', '$reserved'] }, '$lowStockThreshold'],
        },
      })
      .lean();
  }
}
