import { IsBoolean, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class AddressDto {
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  label!: string;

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

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
