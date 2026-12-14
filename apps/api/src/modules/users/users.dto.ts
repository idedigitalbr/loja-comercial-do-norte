import { UserStatus } from '@prisma/client';
import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  MinLength,
} from 'class-validator';
import { IsValidPhone, SanitizeText } from '../../common/security/input-sanitization';

export class AdminListUsersQueryDto {
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  role?: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  page?: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  pageSize?: string;
}

export class CreateAdminUserDto {
  @SanitizeText()
  @IsEmail()
  @MaxLength(191)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(255)
  password!: string;

  @SanitizeText()
  @IsString()
  @Length(2, 100)
  firstName!: string;

  @SanitizeText()
  @IsString()
  @Length(2, 100)
  lastName!: string;

  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  @IsValidPhone()
  phone?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  roles?: string[];

  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;
}

export class UpdateAdminUserDto {
  @SanitizeText()
  @IsOptional()
  @IsString()
  @Length(2, 100)
  firstName?: string;

  @SanitizeText()
  @IsOptional()
  @IsString()
  @Length(2, 100)
  lastName?: string;

  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  @IsValidPhone()
  phone?: string | null;

  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  password?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  roles?: string[];
}

export class UpdateAdminUserStatusDto {
  @IsEnum(UserStatus)
  status!: UserStatus;
}
