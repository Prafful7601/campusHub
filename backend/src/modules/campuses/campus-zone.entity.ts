import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { AppBaseEntity } from 'src/database/base.entity';
import { Campus } from './campus.entity';
import { Vendor } from 'src/modules/vendors/vendor.entity';
import { DoctorSchedule } from 'src/modules/doctor/doctor-schedule.entity';

@Entity({ name: 'campus_zones' })
export class CampusZone extends AppBaseEntity {
  @Column({ name: 'campus_id', type: 'uuid' })
  campusId!: string;

  @Column()
  name!: string;

  @Column({ default: 'residential' })
  type!: string;

  @Column({ name: 'delivery_eta_minutes', type: 'int', default: 20 })
  deliveryEtaMinutes!: number;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @ManyToOne(() => Campus, (campus) => campus.zones)
  @JoinColumn({ name: 'campus_id' })
  campus!: Campus;

  @OneToMany(() => Vendor, (vendor) => vendor.zone)
  vendors!: Vendor[];

  @OneToMany(() => DoctorSchedule, (schedule) => schedule.zone)
  doctorSchedules!: DoctorSchedule[];
}
