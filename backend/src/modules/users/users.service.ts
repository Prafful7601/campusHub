import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { Repository } from 'typeorm';
import { Wallet } from 'src/modules/wallet/wallet.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Wallet)
    private readonly walletsRepository: Repository<Wallet>,
  ) {}

  async create(dto: CreateUserDto): Promise<User> {
    const existing = await this.usersRepository.findOne({
      where: [{ email: dto.email }, { phone: dto.phone }],
    });

    if (existing) {
      throw new ConflictException('Email or phone already exists');
    }

    const user = this.usersRepository.create({
      campusId: dto.campusId,
      email: dto.email,
      phone: dto.phone,
      fullName: dto.fullName,
      role: dto.role,
      zoneId: dto.zoneId,
      passwordHash: await argon2.hash(dto.password),
    });

    const savedUser = await this.usersRepository.save(user);
    const wallet = this.walletsRepository.create({
      userId: savedUser.id,
      balance: '0.00',
      currency: 'INR',
    });
    await this.walletsRepository.save(wallet);

    return this.findById(savedUser.id);
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['wallet', 'campus', 'zone'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findProfileById(id: string) {
    const user = await this.findById(id);
    return this.sanitizeUser(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      relations: ['wallet'],
    });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.usersRepository.update(id, { lastLoginAt: new Date() });
  }

  sanitizeUser(user: User) {
    return {
      id: user.id,
      campusId: user.campusId,
      email: user.email,
      phone: user.phone,
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      campus: user.campus,
      zone: user.zone,
      wallet: user.wallet,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
