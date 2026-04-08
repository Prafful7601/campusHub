import { IsEmail, IsEnum, IsOptional, IsPhoneNumber, IsString, IsUUID, MinLength } from 'class-validator';
import { UserRole } from 'src/common/enums/role.enum';

export class CreateUserDto {
  @IsUUID()
  campusId!: string;

  @IsEmail()
  email!: string;

  @IsPhoneNumber('IN')
  phone!: string;

  @IsString()
  fullName!: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsOptional()
  @IsUUID()
  zoneId?: string;
}
