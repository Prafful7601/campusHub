import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RedisService } from 'src/integrations/redis.service';
import { Product } from './product.entity';
import { UpsertProductDto } from './dto/upsert-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    private readonly redisService: RedisService,
  ) {}

  async listByVendor(vendorId: string): Promise<Product[]> {
    const cacheKey = `catalog:vendor:${vendorId}`;
    const cached = await this.redisService.getJson<Product[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const products = await this.productsRepository.find({
      where: { vendorId, isAvailable: true },
      order: { category: 'ASC', name: 'ASC' },
    });

    await this.redisService.setJson(cacheKey, products, 120);
    return products;
  }

  async upsert(dto: UpsertProductDto, productId?: string): Promise<Product> {
    const product = productId
      ? await this.productsRepository.preload({ id: productId, ...dto })
      : this.productsRepository.create({
          ...dto,
          inventoryCount: 0,
          currency: 'INR',
          tags: [],
        });

    const saved = await this.productsRepository.save(product as Product);
    await this.redisService.del(`catalog:vendor:${saved.vendorId}`);
    return saved;
  }
}
