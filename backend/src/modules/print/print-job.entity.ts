import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { AppBaseEntity } from 'src/database/base.entity';
import { PrintJobStatus } from 'src/common/enums/print-job-status.enum';
import { PrintColorMode } from 'src/common/enums/print-color-mode.enum';
import { User } from 'src/modules/users/user.entity';
import { Vendor } from 'src/modules/vendors/vendor.entity';

@Entity({ name: 'print_jobs' })
export class PrintJob extends AppBaseEntity {
  @Column({ name: 'campus_id', type: 'uuid' })
  campusId!: string;

  @Column({ name: 'student_id', type: 'uuid' })
  studentId!: string;

  @Column({ name: 'vendor_id', type: 'uuid' })
  vendorId!: string;

  @Column({ name: 'order_id', type: 'uuid', nullable: true })
  orderId?: string | null;

  @Column({ name: 'file_key' })
  fileKey!: string;

  @Column({ name: 'original_filename' })
  originalFilename!: string;

  @Column({ name: 'copies_count', type: 'int', default: 1 })
  copiesCount!: number;

  @Column({
    name: 'color_mode',
    type: 'enum',
    enum: PrintColorMode,
    default: PrintColorMode.BlackAndWhite,
  })
  colorMode!: PrintColorMode;

  @Column({ name: 'paper_size', default: 'A4' })
  paperSize!: string;

  @Column({ name: 'page_count', type: 'int', default: 1 })
  pageCount!: number;

  @Column({ name: 'pickup_time', type: 'timestamptz', nullable: true })
  pickupTime?: Date | null;

  @Column({ name: 'estimated_cost', type: 'numeric', precision: 10, scale: 2 })
  estimatedCost!: string;

  @Column({
    type: 'enum',
    enum: PrintJobStatus,
    default: PrintJobStatus.Uploaded,
  })
  status!: PrintJobStatus;

  @Column({ type: 'text', nullable: true })
  instructions?: string | null;

  @ManyToOne(() => User, (user) => user.printJobs)
  @JoinColumn({ name: 'student_id' })
  student!: User;

  @ManyToOne(() => Vendor)
  @JoinColumn({ name: 'vendor_id' })
  vendor!: Vendor;
}
