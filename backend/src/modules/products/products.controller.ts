import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/enums/role.enum';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UpsertProductDto } from './dto/upsert-product.dto';
import { ProductsService } from './products.service';

@ApiTags('Products')
@Controller({ version: '1' })
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('vendors/:vendorId/products')
  async list(@Param('vendorId') vendorId: string) {
    return this.productsService.listByVendor(vendorId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Vendor, UserRole.Admin)
  @Post('products')
  async create(@Body() dto: UpsertProductDto) {
    return this.productsService.upsert(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Vendor, UserRole.Admin)
  @Patch('products/:productId')
  async update(@Param('productId') productId: string, @Body() dto: UpsertProductDto) {
    return this.productsService.upsert(dto, productId);
  }
}
