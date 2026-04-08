import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne } from 'typeorm';
import { AppBaseEntity } from 'src/database/base.entity';
import { UserRole } from 'src/common/enums/role.enum';
import { Campus } from 'src/modules/campuses/campus.entity';
import { CampusZone } from 'src/modules/campuses/campus-zone.entity';
import { Wallet } from 'src/modules/wallet/wallet.entity';
import { Order } from 'src/modules/orders/order.entity';
import { Delivery } from 'src/modules/deliveries/delivery.entity';
import { PrintJob } from 'src/modules/print/print-job.entity';

@Entity({ name: 'users' })
export class User extends AppBaseEntity {
  @Column({ name: 'campus_id', type: 'uuid' })
  campusId!: string;

  @Column({ unique: true })
  email!: string;

  @Column({ unique: true })
  phone!: string;

  @Column({ name: 'full_name' })
  fullName!: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.Student,
  })
  role!: UserRole;

  @Column({ name: 'password_hash' })
  passwordHash!: string;

  @Column({ name: 'zone_id', type: 'uuid', nullable: true })
  zoneId?: string | null;

  @Column({ name: 'fcm_token', type: 'text', nullable: true })
  fcmToken?: string | null;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @Column({ name: 'last_login_at', type: 'timestamptz', nullable: true })
  lastLoginAt?: Date | null;

  @ManyToOne(() => Campus, (campus) => campus.users)
  @JoinColumn({ name: 'campus_id' })
  campus!: Campus;

  @ManyToOne(() => CampusZone, { nullable: true })
  @JoinColumn({ name: 'zone_id' })
  zone?: CampusZone | null;

  @OneToOne(() => Wallet, (wallet) => wallet.user)
  wallet!: Wallet;

  @OneToMany(() => Order, (order) => order.student)
  orders!: Order[];

  @OneToMany(() => Delivery, (delivery) => delivery.partner)
  deliveries!: Delivery[];

  @OneToMany(() => PrintJob, (printJob) => printJob.student)
  printJobs!: PrintJob[];
}
