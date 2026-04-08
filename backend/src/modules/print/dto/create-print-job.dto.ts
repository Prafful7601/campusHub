import { IsDateString, IsEnum, IsInt, IsNumberString, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { PrintColorMode } from 'src/common/enums/print-color-mode.enum';

export class CreatePrintJobDto {
  @IsUUID()
  vendorId!: string;

  @IsString()
  fileKey!: string;

  @IsString()
  originalFilename!: string;

  @IsInt()
  @Min(1)
  copiesCount!: number;

  @IsEnum(PrintColorMode)
  colorMode!: PrintColorMode;

  @IsString()
  paperSize!: string;

  @IsInt()
  @Min(1)
  pageCount!: number;

  @IsOptional()
  @IsDateString()
  pickupTime?: string;

  @IsNumberString()
  estimatedCost!: string;

  @IsOptional()
  @IsString()
  instructions?: string;
}
