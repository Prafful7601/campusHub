import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { TopUpWalletDto } from './dto/top-up-wallet.dto';
import { WalletService } from './wallet.service';

@ApiTags('Wallet')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'wallet', version: '1' })
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get()
  async getWallet(@CurrentUser() user: { sub: string }) {
    return this.walletService.getWalletByUser(user.sub);
  }

  @Post('top-up')
  async topUp(@CurrentUser() user: { sub: string }, @Body() dto: TopUpWalletDto) {
    return this.walletService.createTopUp(user.sub, Number(dto.amount));
  }
}
