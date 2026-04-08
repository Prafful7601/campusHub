import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne } from 'typeorm';
import { AppBaseEntity } from 'src/database/base.entity';
import { Campus } from 'src/modules/campuses/campus.entity';
import { CampusZone } from 'src/modules/campuses/campus-zone.entity';
import { User } from 'src/modules/users/user.entity';
import { Vendor } from 'src/modules/vendors/vendor.entity';
import { OrderItem } from './order-item.entity';
import { OrderStatus } from 'src/common/enums/order-status.enum';
import { PaymentMethod } from 'src/common/enums/payment-method.enum';
import { PaymentStatus } from 'src/common/enums/payment-status.enum';
import { Delivery } from 'src/modules/deliveries/delivery.entity';

@Entity({ name: 'orders' })
export class Order extends AppBaseEntity {
  @Column({ name: 'campus_id', type: 'uuid' })
  campusId!: string;

  @Column({ name: 'student_id', type: 'uuid' })
  studentId!: string;

  @Column({ name: 'vendor_id', type: 'uuid' })
  vendorId!: string;

  @Column({ name: 'zone_id', type: 'uuid' })
  zoneId!: string;

  @Column({ default: 'food' })
  type!: string;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.Pending,
  })
  status!: OrderStatus;

  @Column({ name: 'fulfillment_type', default: 'delivery' })
  fulfillmentType!: string;

  @Column({
    name: 'payment_method',
    type: 'enum',
    enum: PaymentMethod,
  })
  paymentMethod!: PaymentMethod;

  @Column({
    name: 'payment_status',
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.Pending,
  })
  paymentStatus!: PaymentStatus;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  subtotal!: string;

  @Column({ name: 'delivery_fee', type: 'numeric', precision: 10, scale: 2, default: 0 })
  deliveryFee!: string;

  @Column({ name: 'platform_fee', type: 'numeric', precision: 10, scale: 2, default: 0 })
  platformFee!: string;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  total!: string;

  @Column({ type: 'text', nullable: true })
  notes?: string | null;

  @Column({ name: 'scheduled_for', type: 'timestamptz', nullable: true })
  scheduledFor?: Date | null;

  @Column({ name: 'accepted_at', type: 'timestamptz', nullable: true })
  acceptedAt?: Date | null;

  @Column({ name: 'prepared_at', type: 'timestamptz', nullable: true })
  preparedAt?: Date | null;

  @Column({ name: 'delivered_at', type: 'timestamptz', nullable: true })
  deliveredAt?: Date | null;

  @ManyToOne(() => Campus)
  @JoinColumn({ name: 'campus_id' })
  campus!: Campus;

  @ManyToOne(() => User, (user) => user.orders)
  @JoinColumn({ name: 'student_id' })
  student!: User;

  @ManyToOne(() => Vendor, (vendor) => vendor.orders)
  @JoinColumn({ name: 'vendor_id' })
  vendor!: Vendor;

  @ManyToOne(() => CampusZone)
  @JoinColumn({ name: 'zone_id' })
  zone!: CampusZone;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items!: OrderItem[];

  @OneToOne(() => Delivery, (delivery) => delivery.order)
  delivery?: Delivery;
}
