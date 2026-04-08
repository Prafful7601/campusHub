import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { AppBaseEntity } from 'src/database/base.entity';
import { WalletTransactionStatus } from 'src/common/enums/wallet-transaction-status.enum';
import { WalletTransactionType } from 'src/common/enums/wallet-transaction-type.enum';
import { Wallet } from './wallet.entity';

@Entity({ name: 'wallet_transactions' })
export class WalletTransaction extends AppBaseEntity {
  @Column({ name: 'wallet_id', type: 'uuid' })
  walletId!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'order_id', type: 'uuid', nullable: true })
  orderId?: string | null;

  @Column({
    type: 'enum',
    enum: WalletTransactionType,
  })
  type!: WalletTransactionType;

  @Column({
    type: 'enum',
    enum: WalletTransactionStatus,
    default: WalletTransactionStatus.Pending,
  })
  status!: WalletTransactionStatus;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  amount!: string;

  @Column()
  reference!: string;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  metadata!: Record<string, unknown>;

  @ManyToOne(() => Wallet, (wallet) => wallet.transactions)
  @JoinColumn({ name: 'wallet_id' })
  wallet!: Wallet;
}
