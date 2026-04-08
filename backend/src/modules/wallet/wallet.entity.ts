import { Column, Entity, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { AppBaseEntity } from 'src/database/base.entity';
import { User } from 'src/modules/users/user.entity';
import { WalletTransaction } from './wallet-transaction.entity';

@Entity({ name: 'wallets' })
export class Wallet extends AppBaseEntity {
  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId!: string;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: 0 })
  balance!: string;

  @Column({ default: 'INR' })
  currency!: string;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @OneToOne(() => User, (user) => user.wallet)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @OneToMany(() => WalletTransaction, (transaction) => transaction.wallet)
  transactions!: WalletTransaction[];
}
