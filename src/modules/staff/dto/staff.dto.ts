import {
  IsEmail,
  IsIn,
  IsString,
  MinLength,
  IsArray,
  ArrayUnique,
  IsMongoId,
  ArrayMinSize,
} from 'class-validator';

export class CreateStaffDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(2) name!: string;
  @IsString() @MinLength(8) password!: string;
  @IsArray()
  @ArrayUnique()
  @ArrayMinSize(1)
  @IsMongoId({ each: true })
  roleIds!: string[];
}

export class UpdateStaffDto {
  @IsString() @MinLength(2) name?: string;
  @IsArray()
  @ArrayUnique()
  @IsMongoId({ each: true })
  roleIds?: string[];
  @IsIn(['ACTIVE', 'LOCKED', 'DISABLED']) status?:
    'ACTIVE' | 'LOCKED' | 'DISABLED';
}

export class CreateRoleDto {
  @IsString() @MinLength(2) name!: string;
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  permissions!: string[];
}
