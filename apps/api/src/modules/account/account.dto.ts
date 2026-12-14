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

  @SanitizeText()
  @ValidateIf((_, value) => value !== undefined && value !== null && String(value).trim() !== '')
  @IsString()
  @MaxLength(30)
  @IsValidCpfCnpj()
  document?: string | null;
}

export class UpdateConsentDto {
  @IsBoolean()
  essential!: boolean;

  @IsBoolean()
  analytics!: boolean;

  @IsOptional()
  @IsBoolean()
  marketing?: boolean;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  version?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  updatedAt?: string;
}

export class AnonymizeAccountDto {
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  currentPassword!: string;

  @SanitizeText()
  @IsString()
  @Equals('EXCLUIR MINHA CONTA')
  confirmation!: string;
}

export class CreateAddressDto {
  @IsString()
  @Length(2, 80)
  label!: string;

  @IsString()
  @Length(2, 160)
  recipientName!: string;

  @IsString()
  @Length(2, 180)
  street!: string;

  @IsString()
  @Length(1, 20)
  number!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  complement?: string | null;

  @IsString()
  @Length(2, 120)
  district!: string;

  @IsString()
  @Length(2, 120)
  city!: string;

  @IsString()
  @Matches(/^[A-Za-z]{2}$/)
  state!: string;

  @IsString()
  @Matches(/^\d{5}-?\d{3}$/)
  postalCode!: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

export class UpdateAddressDto {
  @IsOptional()
  @IsString()
  @Length(2, 80)
  label?: string;

  @IsOptional()
  @IsString()
  @Length(2, 160)
  recipientName?: string;

  @IsOptional()
  @IsString()
  @Length(2, 180)
  street?: string;

  @IsOptional()
  @IsString()
  @Length(1, 20)
  number?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  complement?: string | null;

  @IsOptional()
  @IsString()
  @Length(2, 120)
  district?: string;

  @IsOptional()
  @IsString()
  @Length(2, 120)
  city?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z]{2}$/)
  state?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{5}-?\d{3}$/)
  postalCode?: string;
}

export class AddFavoriteDto {
  @IsString()
  @Length(2, 191)
  productId!: string;
}

export class ChangePasswordDto {
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  currentPassword!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(255)
  newPassword!: string;
}

export class AccountOrdersQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(16)
  page?: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  pageSize?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  status?: string;
}
