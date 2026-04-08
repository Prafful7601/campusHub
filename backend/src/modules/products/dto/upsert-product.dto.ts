import { IsBoolean, IsNumberString, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpsertProductDto {
  @IsUUID()
  vendorId!: string;

  @IsUUID()
  campusId!: string;

  @IsString()
  name!: string;

  @IsString()
  category!: string;

  @IsNumberString()
  price!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
