import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { AppBaseEntity } from 'src/database/base.entity';
import { Campus } from 'src/modules/campuses/campus.entity';
import { CampusZone } from 'src/modules/campuses/campus-zone.entity';
import { VendorType } from 'src/common/enums/vendor-type.enum';
import { VendorStatus } from 'src/common/enums/vendor-status.enum';
import { Product } from 'src/modules/products/product.entity';
import { Order } from 'src/modules/orders/order.entity';

@Entity({ name: 'vendors' })
export class Vendor extends AppBaseEntity {
  @Column({ name: 'campus_id', type: 'uuid' })
  campusId!: string;

  @Column({ name: 'zone_id', type: 'uuid' })
  zoneId!: string;

  @Column()
  name!: string;

  @Column({ unique: true })
  slug!: string;

  @Column({
    type: 'enum',
    enum: VendorType,
  })
  type!: VendorType;

  @Column({
    type: 'enum',
    enum: VendorStatus,
    default: VendorStatus.PendingApproval,
  })
  status!: VendorStatus;

  @Column({ name: 'is_open', default: false })
  isOpen!: boolean;

  @Column({ name: 'minimum_order_amount', type: 'numeric', precision: 10, scale: 2, default: 0 })
  minimumOrderAmount!: string;

  @Column({ name: 'delivery_fee', type: 'numeric', precision: 10, scale: 2, default: 0 })
  deliveryFee!: string;

  @Column({ name: 'average_prep_minutes', type: 'int', default: 15 })
  averagePrepMinutes!: number;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  metadata!: Record<string, unknown>;

  @ManyToOne(() => Campus, (campus) => campus.vendors)
  @JoinColumn({ name: 'campus_id' })
  campus!: Campus;

  @ManyToOne(() => CampusZone, (zone) => zone.vendors)
  @JoinColumn({ name: 'zone_id' })
  zone!: CampusZone;

  @OneToMany(() => Product, (product) => product.vendor)
  products!: Product[];

  @OneToMany(() => Order, (order) => order.vendor)
  orders!: Order[];
}
