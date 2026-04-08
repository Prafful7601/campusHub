import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { AppBaseEntity } from 'src/database/base.entity';
import { DoctorSlotStatus } from 'src/common/enums/doctor-slot-status.enum';
import { CampusZone } from 'src/modules/campuses/campus-zone.entity';

@Entity({ name: 'doctor_schedule' })
export class DoctorSchedule extends AppBaseEntity {
  @Column({ name: 'campus_id', type: 'uuid' })
  campusId!: string;

  @Column({ name: 'zone_id', type: 'uuid' })
  zoneId!: string;

  @Column({ name: 'doctor_name' })
  doctorName!: string;

  @Column()
  specialization!: string;

  @Column({ name: 'available_from', type: 'timestamptz' })
  availableFrom!: Date;

  @Column({ name: 'available_to', type: 'timestamptz' })
  availableTo!: Date;

  @Column({ name: 'queue_length', type: 'int', default: 0 })
  queueLength!: number;

  @Column({
    type: 'enum',
    enum: DoctorSlotStatus,
    default: DoctorSlotStatus.Available,
  })
  status!: DoctorSlotStatus;

  @Column({ type: 'text', nullable: true })
  notes?: string | null;

  @ManyToOne(() => CampusZone, (zone) => zone.doctorSchedules)
  @JoinColumn({ name: 'zone_id' })
  zone!: CampusZone;
}
