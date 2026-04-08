import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { DeliveryStatus } from 'src/common/enums/delivery-status.enum';
import { UserRole } from 'src/common/enums/role.enum';
import { RedisService } from 'src/integrations/redis.service';
import { User } from 'src/modules/users/user.entity';
import { Delivery } from './delivery.entity';

type PartnerScore = {
  partner: User;
  score: number;
};

@Injectable()
export class DeliveryAssignmentService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Delivery)
    private readonly deliveriesRepository: Repository<Delivery>,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {}

  async selectBestPartner(
    campusId: string,
    pickupZoneId: string,
    dropZoneId: string,
  ): Promise<PartnerScore | null> {
    const partners = await this.usersRepository.find({
      where: {
        campusId,
        role: UserRole.DeliveryPartner,
        isActive: true,
      },
    });

    const maxActiveJobs = this.configService.get<number>('redis.deliveryMaxActiveJobs', 3);
    const scoredPartners: PartnerScore[] = [];

    for (const partner of partners) {
      const activeJobs = await this.getActiveJobs(partner.id);
      if (activeJobs >= maxActiveJobs) {
        continue;
      }

      let score = 100 - activeJobs * 20;
      if (partner.zoneId === pickupZoneId) {
        score += 40;
      } else if (partner.zoneId === dropZoneId) {
        score += 20;
      }

      scoredPartners.push({ partner, score });
    }

    scoredPartners.sort((left, right) => right.score - left.score);
    return scoredPartners[0] ?? null;
  }

  async getActiveJobs(partnerId: string): Promise<number> {
    const cacheKey = `delivery:partner:${partnerId}:active`;
    const cached = await this.redisService.getJson<number>(cacheKey);
    if (cached !== null) {
      return cached;
    }

    const count = await this.deliveriesRepository.count({
      where: {
        partnerId,
        status: In([
          DeliveryStatus.Assigned,
          DeliveryStatus.Accepted,
          DeliveryStatus.PickedUp,
        ]),
      },
    });

    await this.redisService.setJson(cacheKey, count, 120);
    return count;
  }

  async invalidatePartnerLoad(partnerId: string): Promise<void> {
    await this.redisService.del(`delivery:partner:${partnerId}:active`);
  }
}
