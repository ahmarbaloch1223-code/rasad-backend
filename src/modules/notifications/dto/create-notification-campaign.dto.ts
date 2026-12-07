import { IsIn, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateNotificationCampaignDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  @Matches(/\S/)
  body!: string;

  @IsIn(['PUSH', 'SMS', 'EMAIL', 'WHATSAPP'])
  channel!: 'PUSH' | 'SMS' | 'EMAIL' | 'WHATSAPP';
}
