import { IsNumberString } from 'class-validator';

export class TopUpWalletDto {
  @IsNumberString()
  amount!: string;
}
