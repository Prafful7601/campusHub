import { IsEnum, IsString, IsUUID, MinLength } from 'class-validator';
import { VendorType } from 'src/common/enums/vendor-type.enum';

export class CreateVendorDto {
  @IsUUID()
  campusId!: string;

  @IsUUID()
  zoneId!: string;

  @IsString()
  name!: string;

  @IsString()
  @MinLength(3)
  slug!: string;

  @IsEnum(VendorType)
  type!: VendorType;
}
