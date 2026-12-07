import {
  IsIn,
  IsMongoId,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class UpdateSupportTicketDto {
  @IsOptional()
  @IsIn(['OPEN', 'IN_PROGRESS', 'WAITING', 'RESOLVED', 'CLOSED'])
  status?: 'OPEN' | 'IN_PROGRESS' | 'WAITING' | 'RESOLVED' | 'CLOSED';

  @IsOptional()
  @ValidateIf((_object, value) => value !== null)
  @IsMongoId()
  assignedTo?: string | null;
}

export class ReplyToSupportTicketDto {
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  message!: string;
}
