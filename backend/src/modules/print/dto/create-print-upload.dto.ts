import { IsString } from 'class-validator';

export class CreatePrintUploadDto {
  @IsString()
  fileName!: string;

  @IsString()
  contentType!: string;
}
