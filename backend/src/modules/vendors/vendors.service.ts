import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { VendorStatus } from 'src/common/enums/vendor-status.enum';
import { VendorType } from 'src/common/enums/vendor-type.enum';
import { Vendor } from './vendor.entity';
import { CreateVendorDto } from './dto/create-vendor.dto';

@Injectable()
export class VendorsService {
  constructor(
    @InjectRepository(Vendor)
    private readonly vendorsRepository: Repository<Vendor>,
  ) {}

  async list(campusId: string, type?: string): Promise<Vendor[]> {
    const where: FindOptionsWhere<Vendor> = {
      campusId,
      status: VendorStatus.Approved,
    };

    if (type) {
      where.type = type as VendorType;
    }

    return this.vendorsRepository.find({
      where,
      relations: ['zone'],
      order: { isOpen: 'DESC', name: 'ASC' },
    });
  }

  async create(dto: CreateVendorDto): Promise<Vendor> {
    const vendor = this.vendorsRepository.create({
      ...dto,
      minimumOrderAmount: '0.00',
      deliveryFee: '0.00',
      metadata: {},
    });

    return this.vendorsRepository.save(vendor);
  }

  async updateStatus(id: string, status: VendorStatus): Promise<void> {
    await this.vendorsRepository.update(id, { status });
  }
}
