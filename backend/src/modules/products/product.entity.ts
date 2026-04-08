import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { AppBaseEntity } from 'src/database/base.entity';
import { Vendor } from 'src/modules/vendors/vendor.entity';

@Entity({ name: 'products' })
export class Product extends AppBaseEntity {
  @Column({ name: 'campus_id', type: 'uuid' })
  campusId!: string;

  @Column({ name: 'vendor_id', type: 'uuid' })
  vendorId!: string;

  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column()
  category!: string;

  @Column({ type: 'varchar', nullable: true })
  sku?: string | null;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  price!: string;

  @Column({ default: 'INR' })
  currency!: string;

  @Column({ name: 'inventory_count', type: 'int', default: 0 })
  inventoryCount!: number;

  @Column({ name: 'is_available', default: true })
  isAvailable!: boolean;

  @Column({ name: 'image_url', type: 'text', nullable: true })
  imageUrl?: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  tags!: string[];

  @ManyToOne(() => Vendor, (vendor) => vendor.products)
  @JoinColumn({ name: 'vendor_id' })
  vendor!: Vendor;
}
