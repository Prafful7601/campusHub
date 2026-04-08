import { Column, Entity, OneToMany } from 'typeorm';
import { AppBaseEntity } from 'src/database/base.entity';
import { CampusZone } from './campus-zone.entity';
import { User } from 'src/modules/users/user.entity';
import { Vendor } from 'src/modules/vendors/vendor.entity';

@Entity({ name: 'campuses' })
export class Campus extends AppBaseEntity {
  @Column({ unique: true })
  code!: string;

  @Column()
  name!: string;

  @Column()
  city!: string;

  @Column()
  state!: string;

  @Column({ default: 'India' })
  country!: string;

  @Column({ default: 'Asia/Kolkata' })
  timezone!: string;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @OneToMany(() => CampusZone, (zone) => zone.campus)
  zones!: CampusZone[];

  @OneToMany(() => User, (user) => user.campus)
  users!: User[];

  @OneToMany(() => Vendor, (vendor) => vendor.campus)
  vendors!: Vendor[];
}
