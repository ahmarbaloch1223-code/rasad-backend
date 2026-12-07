import { Type } from 'class-transformer';
import {
  IsDate,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreatePromoDto {
  @IsString()
  @MinLength(2)
  @MaxLength(40)
  @Matches(/^[A-Za-z0-9_-]+$/)
  code!: string;

  @IsIn(['PERCENT', 'FIXED', 'FREE_DELIVERY'])
  type!: 'PERCENT' | 'FIXED' | 'FREE_DELIVERY';

  @Type(() => Number)
  @IsInt()
  @Min(0)
  value!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  minimumOrderPaisa!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  usageLimit!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  perUserLimit!: number;

  @Type(() => Date)
  @IsDate()
  startsAt!: Date;

  @Type(() => Date)
  @IsDate()
  endsAt!: Date;

  @IsIn(['ACTIVE', 'SCHEDULED', 'DRAFT'])
  status!: 'ACTIVE' | 'SCHEDULED' | 'DRAFT';
}

export class UpdatePromoDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(40)
  @Matches(/^[A-Za-z0-9_-]+$/)
  code?: string;

  @IsOptional()
  @IsIn(['PERCENT', 'FIXED', 'FREE_DELIVERY'])
  type?: 'PERCENT' | 'FIXED' | 'FREE_DELIVERY';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  value?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minimumOrderPaisa?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  usageLimit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  perUserLimit?: number;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startsAt?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endsAt?: Date;

  @IsOptional()
  @IsIn(['ACTIVE', 'SCHEDULED', 'DRAFT'])
  status?: 'ACTIVE' | 'SCHEDULED' | 'DRAFT';
}
