import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { AppAudienceGuard } from '../../common/guards/audience.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthPrincipal } from '../../common/decorators/current-user.decorator.js';
import { Cart, CartDocument } from './schemas/cart.schema.js';
import { Product, ProductDocument } from '../products/schemas/product.schema.js';
import { AddCartItemDto, UpdateCartItemDto } from './dto/cart.dto.js';

@ApiTags('App')
@Controller('app/cart')
@UseGuards(JwtAuthGuard, AppAudienceGuard)
@ApiBearerAuth()
export class CartController {
  constructor(
    @InjectModel(Cart.name) private readonly carts: Model<CartDocument>,
    @InjectModel(Product.name) private readonly products: Model<ProductDocument>,
  ) {}

  @Get() async get(@CurrentUser() user: AuthPrincipal) {
    const cart = await this.carts.findOneAndUpdate(
      { userId: new Types.ObjectId(user.sub) },
      { $setOnInsert: { items: [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    return this.populateProducts(cart);
  }

  @Post('items') async add(
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: AddCartItemDto,
  ) {
    const product = await this.products.findOne({
      _id: new Types.ObjectId(dto.productId),
      status: 'ACTIVE',
    });
    if (!product) throw new BadRequestException('Product is unavailable');

    const variantId = dto.variantId ?? 'single';
    if (
      variantId !== 'single' &&
      !product.variants.some((variant) => variant.id === variantId)
    ) {
      throw new BadRequestException('Invalid product variant');
    }

    const userId = new Types.ObjectId(user.sub);
    const cart = await this.carts.findOneAndUpdate(
      { userId },
      { $setOnInsert: { items: [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    const productObjectId = new Types.ObjectId(dto.productId);
    const itemFilter = {
      _id: cart._id,
      userId,
      items: { $elemMatch: { productId: productObjectId, variantId } },
    };
    const incremented = await this.carts.updateOne(itemFilter, {
      $inc: { 'items.$.quantity': dto.quantity },
    });
    if (!incremented.matchedCount) {
      const inserted = await this.carts.updateOne(
        {
          _id: cart._id,
          userId,
          items: { $not: { $elemMatch: { productId: productObjectId, variantId } } },
        },
        {
          $push: {
            items: { productId: productObjectId, variantId, quantity: dto.quantity },
          },
        },
      );
      if (!inserted.matchedCount) {
        const retriedIncrement = await this.carts.updateOne(itemFilter, {
          $inc: { 'items.$.quantity': dto.quantity },
        });
        if (!retriedIncrement.matchedCount) {
          throw new BadRequestException('Could not update cart. Please try again.');
        }
      }
    }
    return this.populateProducts(await this.carts.findById(cart._id));
  }

  @Patch('items/:productId/:variantId') async update(
    @CurrentUser() user: AuthPrincipal,
    @Param('productId') productId: string,
    @Param('variantId') variantId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new BadRequestException('Invalid product ID');
    }
    const result = await this.carts.updateOne(
      {
        userId: new Types.ObjectId(user.sub),
        items: {
          $elemMatch: {
            productId: new Types.ObjectId(productId),
            variantId,
          },
        },
      },
      { $set: { 'items.$.quantity': dto.quantity } },
    );
    if (!result.matchedCount) throw new NotFoundException('Cart item not found');
    return { success: true };
  }

  @Delete('items/:productId/:variantId') async remove(
    @CurrentUser() user: AuthPrincipal,
    @Param('productId') productId: string,
    @Param('variantId') variantId: string,
  ) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new BadRequestException('Invalid product ID');
    }
    const result = await this.carts.updateOne(
      {
        userId: new Types.ObjectId(user.sub),
        items: {
          $elemMatch: {
            productId: new Types.ObjectId(productId),
            variantId,
          },
        },
      },
      {
        $pull: {
          items: {
            productId: new Types.ObjectId(productId),
            variantId,
          },
        },
      },
    );
    if (!result.matchedCount) throw new NotFoundException('Cart item not found');
    return { success: true };
  }

  @Post('promo') promo(
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: { code: string },
  ) {
    return this.carts.findOneAndUpdate(
      { userId: new Types.ObjectId(user.sub) },
      { promoCode: dto.code },
      { new: true, upsert: true },
    );
  }

  private populateProducts(cart: CartDocument | null) {
    if (!cart) throw new NotFoundException('Cart not found');
    return this.carts.populate(cart, {
      path: 'items.productId',
      populate: [
        { path: 'brandId', select: 'name' },
        { path: 'categoryId', select: 'name tone' },
      ],
    });
  }
}
