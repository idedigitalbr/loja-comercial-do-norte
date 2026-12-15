import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ enum: UserStatus, enumName: 'UserStatus' })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiPropertyOptional({ type: String, maxLength: 60 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  role?: string;

  @ApiPropertyOptional({ type: String, maxLength: 16 })
  @IsOptional()
  @IsString()
  @MaxLength(16)
  page?: string;

  @ApiPropertyOptional({ type: String, maxLength: 16 })
  @IsOptional()
  @IsString()
  @MaxLength(16)
  pageSize?: string;
}

export class CreateAdminUserDto {
  @ApiProperty({ type: String, format: 'email', maxLength: 191 })
  @SanitizeText()
  @IsEmail()
  @MaxLength(191)
  email!: string;

  @ApiProperty({ type: String, minLength: 8, maxLength: 255, format: 'password' })
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  password!: string;

  @ApiProperty({ type: String, minLength: 2, maxLength: 100 })
  @SanitizeText()
  @IsString()
  @Length(2, 100)
  firstName!: string;

  @ApiProperty({ type: String, minLength: 2, maxLength: 100 })
  @SanitizeText()
  @IsString()
  @Length(2, 100)
  lastName!: string;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 30 })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  @IsValidPhone()
  phone?: string | null;

  @ApiPropertyOptional({ type: [String], maxItems: 10 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  roles?: string[];

  @ApiPropertyOptional({ enum: UserStatus, enumName: 'UserStatus' })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;
}

export class UpdateAdminUserDto {
  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 100 })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @Length(2, 100)
  firstName?: string;

  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 100 })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @Length(2, 100)
  lastName?: string;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 30 })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  @IsValidPhone()
  phone?: string | null;

  @ApiPropertyOptional({ type: String, minLength: 8, maxLength: 255, format: 'password' })
  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  password?: string;

  @ApiPropertyOptional({ type: [String], maxItems: 10 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  roles?: string[];
}

export class UpdateAdminUserStatusDto {
  @ApiProperty({ enum: UserStatus, enumName: 'UserStatus' })
  @IsEnum(UserStatus)
  status!: UserStatus;
}
