import { IsIn, IsInt, IsMongoId, Min } from 'class-validator';

export class InitiatePaymentDto {
  @IsMongoId()
  orderId!: string;

  @IsInt()
  @Min(0)
  amountPaisa!: number;

  @IsIn(['COD'])
  method!: 'COD';
}
