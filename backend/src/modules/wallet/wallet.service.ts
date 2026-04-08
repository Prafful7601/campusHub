import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RazorpayService } from 'src/integrations/razorpay.service';
import { WalletTransactionStatus } from 'src/common/enums/wallet-transaction-status.enum';
import { WalletTransactionType } from 'src/common/enums/wallet-transaction-type.enum';
import { Wallet } from './wallet.entity';
import { WalletTransaction } from './wallet-transaction.entity';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private readonly walletRepository: Repository<Wallet>,
    @InjectRepository(WalletTransaction)
    private readonly walletTransactionsRepository: Repository<WalletTransaction>,
    private readonly razorpayService: RazorpayService,
  ) {}

  async getWalletByUser(userId: string): Promise<Wallet> {
    const wallet = await this.walletRepository.findOne({
      where: { userId },
      relations: ['transactions'],
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    return wallet;
  }

  async debit(userId: string, amount: number, orderId: string, reference: string): Promise<void> {
    const wallet = await this.getWalletByUser(userId);
    const currentBalance = Number(wallet.balance);

    if (currentBalance < amount) {
      throw new BadRequestException('Insufficient wallet balance');
    }

    wallet.balance = (currentBalance - amount).toFixed(2);
    await this.walletRepository.save(wallet);

    await this.walletTransactionsRepository.save(
      this.walletTransactionsRepository.create({
        walletId: wallet.id,
        userId,
        orderId,
        type: WalletTransactionType.Debit,
        status: WalletTransactionStatus.Completed,
        amount: amount.toFixed(2),
        reference,
        metadata: {},
      }),
    );
  }

  async createTopUp(userId: string, amount: number) {
    const wallet = await this.getWalletByUser(userId);
    const receipt = `wallet_${wallet.id}_${Date.now()}`;
    const paymentOrder = await this.razorpayService.createOrder(
      Math.round(amount * 100),
      receipt,
    );

    await this.walletTransactionsRepository.save(
      this.walletTransactionsRepository.create({
        walletId: wallet.id,
        userId,
        type: WalletTransactionType.Credit,
        status: WalletTransactionStatus.Pending,
        amount: amount.toFixed(2),
        reference: receipt,
        metadata: {
          providerOrder: paymentOrder,
        },
      }),
    );

    return paymentOrder;
  }
}
