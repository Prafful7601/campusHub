import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { AppBaseEntity } from 'src/database/base.entity';
import { DeliveryStatus } from 'src/common/enums/delivery-status.enum';
import { Order } from 'src/modules/orders/order.entity';
import { User } from 'src/modules/users/user.entity';
import { CampusZone } from 'src/modules/campuses/campus-zone.entity';

@Entity({ name: 'deliveries' })
export class Delivery extends AppBaseEntity {
  @Column({ name: 'order_id', type: 'uuid', unique: true })
  orderId!: string;

  @Column({ name: 'campus_id', type: 'uuid' })
  campusId!: string;

  @Column({ name: 'partner_id', type: 'uuid', nullable: true })
  partnerId?: string | null;

  @Column({ name: 'pickup_zone_id', type: 'uuid' })
  pickupZoneId!: string;

  @Column({ name: 'drop_zone_id', type: 'uuid' })
  dropZoneId!: string;

  @Column({
    type: 'enum',
    enum: DeliveryStatus,
    default: DeliveryStatus.PendingAssignment,
  })
  status!: DeliveryStatus;

  @Column({ name: 'route_score', type: 'numeric', precision: 10, scale: 2, default: 0 })
  routeScore!: string;

  @Column({ name: 'earning_amount', type: 'numeric', precision: 10, scale: 2, default: 0 })
  earningAmount!: string;

  @Column({ name: 'assigned_at', type: 'timestamptz', nullable: true })
  assignedAt?: Date | null;

  @Column({ name: 'picked_up_at', type: 'timestamptz', nullable: true })
  pickedUpAt?: Date | null;

  @Column({ name: 'delivered_at', type: 'timestamptz', nullable: true })
  deliveredAt?: Date | null;

  @OneToOne(() => Order, (order) => order.delivery)
  @JoinColumn({ name: 'order_id' })
  order!: Order;

  @ManyToOne(() => User, (user) => user.deliveries, { nullable: true })
  @JoinColumn({ name: 'partner_id' })
  partner?: User | null;

  @ManyToOne(() => CampusZone)
  @JoinColumn({ name: 'pickup_zone_id' })
  pickupZone!: CampusZone;

  @ManyToOne(() => CampusZone)
  @JoinColumn({ name: 'drop_zone_id' })
  dropZone!: CampusZone;
}
