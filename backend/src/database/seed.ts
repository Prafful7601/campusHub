import 'dotenv/config';
import dataSource from './typeorm.config';
import * as argon2 from 'argon2';
import { DoctorSlotStatus } from 'src/common/enums/doctor-slot-status.enum';
import { UserRole } from 'src/common/enums/role.enum';
import { VendorStatus } from 'src/common/enums/vendor-status.enum';
import { VendorType } from 'src/common/enums/vendor-type.enum';
import { Campus } from 'src/modules/campuses/campus.entity';
import { CampusZone } from 'src/modules/campuses/campus-zone.entity';
import { DoctorSchedule } from 'src/modules/doctor/doctor-schedule.entity';
import { Product } from 'src/modules/products/product.entity';
import { User } from 'src/modules/users/user.entity';
import { Vendor } from 'src/modules/vendors/vendor.entity';
import { Wallet } from 'src/modules/wallet/wallet.entity';
import { WalletTransaction } from 'src/modules/wallet/wallet-transaction.entity';
import { WalletTransactionStatus } from 'src/common/enums/wallet-transaction-status.enum';
import { WalletTransactionType } from 'src/common/enums/wallet-transaction-type.enum';

async function seed() {
  await dataSource.initialize();

  const campusRepository = dataSource.getRepository(Campus);
  const zoneRepository = dataSource.getRepository(CampusZone);
  const userRepository = dataSource.getRepository(User);
  const walletRepository = dataSource.getRepository(Wallet);
  const walletTransactionRepository = dataSource.getRepository(WalletTransaction);
  const vendorRepository = dataSource.getRepository(Vendor);
  const productRepository = dataSource.getRepository(Product);
  const doctorRepository = dataSource.getRepository(DoctorSchedule);

  let campus = await campusRepository.findOne({ where: { code: 'main-campus' } });
  if (!campus) {
    campus = await campusRepository.save(
      campusRepository.create({
        code: 'main-campus',
        name: 'CampusHub Demo University',
        city: 'Pune',
        state: 'Maharashtra',
        country: 'India',
        timezone: 'Asia/Kolkata',
      }),
    );
  }

  const zones = ['Hostel A', 'Hostel B', 'Hostel C', 'Library', 'Academic Block', 'Faculty Housing'];

  for (const [index, zoneName] of zones.entries()) {
    const existing = await zoneRepository.findOne({
      where: { campusId: campus.id, name: zoneName },
    });

    if (!existing) {
      await zoneRepository.save(
        zoneRepository.create({
          campusId: campus.id,
          name: zoneName,
          type: 'campus',
          deliveryEtaMinutes: 15 + index,
          sortOrder: index,
        }),
      );
    }
  }

  const allZones = await zoneRepository.find({ where: { campusId: campus.id } });
  const zoneByName = new Map(allZones.map((zone) => [zone.name, zone]));

  const demoPasswordHash = await argon2.hash('CampusHub@123');
  const demoUsers = [
    {
      email: 'student@campushub.test',
      phone: '+919900000001',
      fullName: 'Aarav Mehta',
      role: UserRole.Student,
      zoneName: 'Hostel B',
      walletBalance: '1200.00',
    },
    {
      email: 'delivery@campushub.test',
      phone: '+919900000002',
      fullName: 'Nisha Rao',
      role: UserRole.DeliveryPartner,
      zoneName: 'Academic Block',
      walletBalance: '250.00',
    },
    {
      email: 'admin@campushub.test',
      phone: '+919900000003',
      fullName: 'Prafful Gupta',
      role: UserRole.Admin,
      zoneName: 'Faculty Housing',
      walletBalance: '0.00',
    },
  ];

  for (const demoUser of demoUsers) {
    let user = await userRepository.findOne({
      where: { email: demoUser.email },
      relations: ['wallet'],
    });

    if (!user) {
      user = await userRepository.save(
        userRepository.create({
          campusId: campus.id,
          email: demoUser.email,
          phone: demoUser.phone,
          fullName: demoUser.fullName,
          role: demoUser.role,
          passwordHash: demoPasswordHash,
          zoneId: zoneByName.get(demoUser.zoneName)?.id,
          isActive: true,
        }),
      );
    }

    let wallet = await walletRepository.findOne({
      where: { userId: user.id },
    });

    if (!wallet) {
      wallet = await walletRepository.save(
        walletRepository.create({
          userId: user.id,
          balance: demoUser.walletBalance,
          currency: 'INR',
          isActive: true,
        }),
      );

      if (Number(demoUser.walletBalance) > 0) {
        await walletTransactionRepository.save(
          walletTransactionRepository.create({
            walletId: wallet.id,
            userId: user.id,
            type: WalletTransactionType.Credit,
            status: WalletTransactionStatus.Completed,
            amount: demoUser.walletBalance,
            reference: `seed_${user.email}`,
            metadata: {
              source: 'seed',
            },
          }),
        );
      }
    }
  }

  const vendorSeeds = [
    {
      name: 'Night Owl Canteen',
      slug: 'night-owl-canteen',
      type: VendorType.Canteen,
      zoneName: 'Academic Block',
      deliveryFee: '18.00',
      minimumOrderAmount: '80.00',
      averagePrepMinutes: 14,
      metadata: { heroTag: 'Late-night bowls' },
      isOpen: true,
    },
    {
      name: 'Hostel Essentials',
      slug: 'hostel-essentials',
      type: VendorType.HostelStore,
      zoneName: 'Hostel B',
      deliveryFee: '10.00',
      minimumOrderAmount: '50.00',
      averagePrepMinutes: 8,
      metadata: { heroTag: 'Groceries in 12 min' },
      isOpen: true,
    },
    {
      name: 'PrintSprint Studio',
      slug: 'printsprint-studio',
      type: VendorType.PrintShop,
      zoneName: 'Library',
      deliveryFee: '0.00',
      minimumOrderAmount: '20.00',
      averagePrepMinutes: 20,
      metadata: { heroTag: 'Assignments, posters, notes' },
      isOpen: true,
    },
    {
      name: 'Campus Medico',
      slug: 'campus-medico',
      type: VendorType.Pharmacy,
      zoneName: 'Faculty Housing',
      deliveryFee: '12.00',
      minimumOrderAmount: '40.00',
      averagePrepMinutes: 10,
      metadata: { heroTag: 'OTC meds and basics' },
      isOpen: true,
    },
  ];

  for (const seedVendor of vendorSeeds) {
    const existingVendor = await vendorRepository.findOne({
      where: { slug: seedVendor.slug },
    });

    if (!existingVendor) {
      await vendorRepository.save(
        vendorRepository.create({
          campusId: campus.id,
          zoneId: zoneByName.get(seedVendor.zoneName)?.id ?? allZones[0].id,
          name: seedVendor.name,
          slug: seedVendor.slug,
          type: seedVendor.type,
          status: VendorStatus.Approved,
          isOpen: seedVendor.isOpen,
          deliveryFee: seedVendor.deliveryFee,
          minimumOrderAmount: seedVendor.minimumOrderAmount,
          averagePrepMinutes: seedVendor.averagePrepMinutes,
          metadata: seedVendor.metadata,
        }),
      );
    }
  }

  const seededVendors = await vendorRepository.find({ where: { campusId: campus.id } });
  const vendorBySlug = new Map(seededVendors.map((vendor) => [vendor.slug, vendor]));

  const productSeeds = [
    ['night-owl-canteen', 'Peri Peri Wrap Combo', 'Combos', '162.00'],
    ['night-owl-canteen', 'Masala Maggie Bowl', 'Quick Bites', '79.00'],
    ['night-owl-canteen', 'Cold Coffee', 'Beverages', '55.00'],
    ['hostel-essentials', 'Notebook Pack', 'Stationery', '95.00'],
    ['hostel-essentials', 'Instant Noodles', 'Groceries', '35.00'],
    ['hostel-essentials', 'Toothpaste', 'Daily Essentials', '60.00'],
    ['printsprint-studio', 'A4 Black & White Print', 'Print', '2.00'],
    ['printsprint-studio', 'A4 Color Print', 'Print', '10.00'],
    ['campus-medico', 'Paracetamol Strip', 'Medicines', '28.00'],
    ['campus-medico', 'Bandage Roll', 'First Aid', '45.00'],
  ] as const;

  for (const [vendorSlug, name, category, price] of productSeeds) {
    const vendor = vendorBySlug.get(vendorSlug);
    if (!vendor) {
      continue;
    }

    const existingProduct = await productRepository.findOne({
      where: { vendorId: vendor.id, name },
    });

    if (!existingProduct) {
      await productRepository.save(
        productRepository.create({
          campusId: campus.id,
          vendorId: vendor.id,
          name,
          category,
          price,
          currency: 'INR',
          inventoryCount: 200,
          isAvailable: true,
          tags: [category.toLowerCase()],
          description: `${name} from ${vendor.name}`,
        }),
      );
    }
  }

  const doctorSlots = [
    {
      doctorName: 'Dr. Riya Shah',
      specialization: 'General Physician',
      zoneName: 'Academic Block',
      availableFrom: new Date('2026-04-08T17:00:00+05:30'),
      availableTo: new Date('2026-04-08T20:00:00+05:30'),
      queueLength: 4,
      status: DoctorSlotStatus.Available,
      notes: 'Walk-ins supported',
    },
    {
      doctorName: 'Dr. Aman Verma',
      specialization: 'Sports Medicine',
      zoneName: 'Faculty Housing',
      availableFrom: new Date('2026-04-08T18:00:00+05:30'),
      availableTo: new Date('2026-04-08T21:00:00+05:30'),
      queueLength: 2,
      status: DoctorSlotStatus.Busy,
      notes: 'Appointment slots preferred',
    },
  ];

  for (const slot of doctorSlots) {
    const existingSlot = await doctorRepository.findOne({
      where: {
        campusId: campus.id,
        doctorName: slot.doctorName,
        availableFrom: slot.availableFrom,
      },
    });

    if (!existingSlot) {
      await doctorRepository.save(
        doctorRepository.create({
          campusId: campus.id,
          zoneId: zoneByName.get(slot.zoneName)?.id ?? allZones[0].id,
          doctorName: slot.doctorName,
          specialization: slot.specialization,
          availableFrom: slot.availableFrom,
          availableTo: slot.availableTo,
          queueLength: slot.queueLength,
          status: slot.status,
          notes: slot.notes,
        }),
      );
    }
  }

  await dataSource.destroy();
}

void seed();
