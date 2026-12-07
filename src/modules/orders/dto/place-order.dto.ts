import { Type } from 'class-transformer';
import {
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

class OrderAddressSnapshotDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsString()
  @Matches(/^\+923\d{9}$/)
  phone!: string;

  @IsString()
  @MinLength(5)
  @MaxLength(240)
  line1!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  city!: string;
}

export class PlaceOrderDto {
  @IsObject()
  @ValidateNested()
  @Type(() => OrderAddressSnapshotDto)
  addressSnapshot!: OrderAddressSnapshotDto;

  @IsIn(['COD'])
  paymentMethod!: 'COD';

  @IsString()
  @MinLength(16)
  @MaxLength(100)
  @Matches(/^[A-Za-z0-9_-]+$/)
  idempotencyKey!: string;

  @IsString()
  @IsOptional()
  @MaxLength(40)
  promoCode?: string;
}
