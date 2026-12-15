import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Equals, IsBoolean, IsOptional, IsString, Length, Matches, MaxLength, MinLength, registerDecorator, ValidateIf, ValidationOptions } from 'class-validator';
import { IsValidPhone, SanitizeText } from '../../common/security/input-sanitization';

function isValidCpf(digits: string): boolean {
  if (!/^\d{11}$/.test(digits) || /^(\d)\1{10}$/.test(digits)) return false;
  const calcDigit = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i += 1) {
      sum += Number(digits[i]) * (length + 1 - i);
    }
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };
  return calcDigit(9) === Number(digits[9]) && calcDigit(10) === Number(digits[10]);
}

function isValidCnpj(digits: string): boolean {
  if (!/^\d{14}$/.test(digits) || /^(\d)\1{13}$/.test(digits)) return false;
  const calcDigit = (weights: number[]) => {
    let sum = 0;
    for (let i = 0; i < weights.length; i += 1) {
      sum += Number(digits[i]) * weights[i];
    }
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };
  return (
    calcDigit([5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(digits[12]) &&
    calcDigit([6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(digits[13])
  );
}

export function isValidCpfCnpj(value: string): boolean {
  if (typeof value !== 'string') return false;
  const digits = value.replace(/\D/g, '');
  if (digits.length === 11) return isValidCpf(digits);
  if (digits.length === 14) return isValidCnpj(digits);
  return false;
}

export function IsValidCpfCnpj(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'isValidCpfCnpj',
      target: object.constructor,
      propertyName,
      options: { message: 'INVALID_CPF_CNPJ', ...validationOptions },
      validator: {
        validate(value: unknown) {
          if (value === undefined || value === null || value === '') return true;
          return typeof value === 'string' && isValidCpfCnpj(value);
        },
      },
    });
  };
}

export class UpdateProfileDto {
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

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 30, description: 'Telefone brasileiro válido (DDD + número).' })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  @IsValidPhone()
  phone?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 30, description: 'CPF (11 dígitos) ou CNPJ (14 dígitos) válido.' })
  @SanitizeText()
  @ValidateIf((_, value) => value !== undefined && value !== null && String(value).trim() !== '')
  @IsString()
  @MaxLength(30)
  @IsValidCpfCnpj()
  document?: string | null;
}

export class UpdateConsentDto {
  @ApiProperty({ type: Boolean })
  @IsBoolean()
  essential!: boolean;

  @ApiProperty({ type: Boolean })
  @IsBoolean()
  analytics!: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @IsBoolean()
  marketing?: boolean;

  @ApiPropertyOptional({ type: String, maxLength: 40 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  version?: string;

  @ApiPropertyOptional({ type: String, maxLength: 64 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  updatedAt?: string;
}

export class AnonymizeAccountDto {
  @ApiProperty({ type: String, minLength: 8, maxLength: 255, format: 'password' })
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  currentPassword!: string;

  @ApiProperty({ type: String, enum: ['EXCLUIR MINHA CONTA'] })
  @SanitizeText()
  @IsString()
  @Equals('EXCLUIR MINHA CONTA')
  confirmation!: string;
}

export class CreateAddressDto {
  @ApiProperty({ type: String, minLength: 2, maxLength: 80, example: 'Matriz' })
  @IsString()
  @Length(2, 80)
  label!: string;

  @ApiProperty({ type: String, minLength: 2, maxLength: 160 })
  @IsString()
  @Length(2, 160)
  recipientName!: string;

  @ApiProperty({ type: String, minLength: 2, maxLength: 180 })
  @IsString()
  @Length(2, 180)
  street!: string;

  @ApiProperty({ type: String, minLength: 1, maxLength: 20 })
  @IsString()
  @Length(1, 20)
  number!: string;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  complement?: string | null;

  @ApiProperty({ type: String, minLength: 2, maxLength: 120 })
  @IsString()
  @Length(2, 120)
  district!: string;

  @ApiProperty({ type: String, minLength: 2, maxLength: 120 })
  @IsString()
  @Length(2, 120)
  city!: string;

  @ApiProperty({ type: String, pattern: '^[A-Za-z]{2}$', example: 'PA' })
  @IsString()
  @Matches(/^[A-Za-z]{2}$/)
  state!: string;

  @ApiProperty({ type: String, pattern: '^\\d{5}-?\\d{3}$', example: '66080-650' })
  @IsString()
  @Matches(/^\d{5}-?\d{3}$/)
  postalCode!: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

export class UpdateAddressDto {
  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 80 })
  @IsOptional()
  @IsString()
  @Length(2, 80)
  label?: string;

  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 160 })
  @IsOptional()
  @IsString()
  @Length(2, 160)
  recipientName?: string;

  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 180 })
  @IsOptional()
  @IsString()
  @Length(2, 180)
  street?: string;

  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 20 })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  number?: string;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  complement?: string | null;

  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 120 })
  @IsOptional()
  @IsString()
  @Length(2, 120)
  district?: string;

  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 120 })
  @IsOptional()
  @IsString()
  @Length(2, 120)
  city?: string;

  @ApiPropertyOptional({ type: String, pattern: '^[A-Za-z]{2}$' })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z]{2}$/)
  state?: string;

  @ApiPropertyOptional({ type: String, pattern: '^\\d{5}-?\\d{3}$' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{5}-?\d{3}$/)
  postalCode?: string;
}

export class AddFavoriteDto {
  @ApiProperty({ type: String, minLength: 2, maxLength: 191 })
  @IsString()
  @Length(2, 191)
  productId!: string;
}

export class ChangePasswordDto {
  @ApiProperty({ type: String, minLength: 8, maxLength: 255, format: 'password' })
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  currentPassword!: string;

  @ApiProperty({ type: String, minLength: 8, maxLength: 255, format: 'password' })
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  newPassword!: string;
}

export class AccountOrdersQueryDto {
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

  @ApiPropertyOptional({ type: String, maxLength: 40 })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  status?: string;
}
