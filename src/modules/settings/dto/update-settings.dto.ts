import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsObject,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class BusinessSettingsValueDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(3)
  currency!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  timezone!: string;

  @IsInt()
  @Min(0)
  minimumOrderPaisa!: number;

  @IsInt()
  @Min(0)
  deliveryChargePaisa!: number;

  @IsInt()
  @Min(0)
  freeDeliveryFromPaisa!: number;
}

export class UpdateSettingsDto {
  @IsIn(['business'])
  key!: 'business';

  @IsObject()
  @ValidateNested()
  @Type(() => BusinessSettingsValueDto)
  value!: BusinessSettingsValueDto;
}
