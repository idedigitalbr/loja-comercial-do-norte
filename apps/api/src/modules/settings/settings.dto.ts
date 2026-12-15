import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmailEventKey, PaymentEnvironment, RecordStatus, SmtpSecurity } from '@prisma/client';
import { IsBoolean, IsEmail, IsEnum, IsInt, IsOptional, IsString, IsUrl, Length, Matches, Max, MaxLength, Min } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import type { EmailTemplateInput, LegalSettings, NotificationPreferenceInput, PaymentSettingsInput, SiteBannerInput, SiteUpdateInput, SmtpSettingsInput } from './settings.types';
import type { PaymentConnectionTestInput } from './payment-settings.service';

export class SiteUpdateDto implements SiteUpdateInput {
  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 160 }) @IsOptional() @IsString() @Length(2, 160) siteName?: string;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 500 }) @IsOptional() @IsString() @Length(1, 500) logoPath?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 500 }) @IsOptional() @IsString() @Length(1, 500) faviconPath?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 2, maxLength: 255 }) @IsOptional() @IsString() @Length(2, 255) address?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 2, maxLength: 40 }) @IsOptional() @IsString() @Length(2, 40) phone?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 2, maxLength: 40 }) @IsOptional() @IsString() @Length(2, 40) whatsapp?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, format: 'uri' }) @IsOptional() @IsUrl({ protocols: ['http', 'https'], require_protocol: true }) instagramUrl?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 2, maxLength: 180 }) @IsOptional() @IsString() @Length(2, 180) title?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 2, maxLength: 4000 }) @IsOptional() @IsString() @Length(2, 4000) description?: string | null;
}

export class SiteBannerDto implements SiteBannerInput {
  @ApiProperty({ type: String, minLength: 1, maxLength: 500 }) @IsString() @Length(1, 500) desktopPath!: string;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 500 }) @IsOptional() @IsString() @Length(1, 500) mobilePath?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 120 }) @IsOptional() @IsString() @Length(1, 120) eyebrow?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 220 }) @IsOptional() @IsString() @Length(1, 220) title?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 4000 }) @IsOptional() @IsString() @Length(1, 4000) description?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 120 }) @IsOptional() @IsString() @Length(1, 120) ctaLabel?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 500 }) @IsOptional() @IsString() @Length(1, 500) @Matches(/^(?:\/(?!\/)[^\s]*|https:\/\/[^\s]+|mailto:[^\s]+|tel:[^\s]+)$/i, { message: 'Use um caminho interno ou uma URL https, mailto ou tel.' }) ctaHref?: string | null;
  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 9999 }) @IsOptional() @IsInt() @Min(0) @Max(9999) sortOrder?: number;
  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' }) @IsOptional() @IsEnum(RecordStatus) status?: RecordStatus;
}

export class SiteBannerUpdateDto implements Partial<SiteBannerInput> {
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 500 }) @IsOptional() @IsString() @Length(1, 500) desktopPath?: string;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 500 }) @IsOptional() @IsString() @Length(1, 500) mobilePath?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 120 }) @IsOptional() @IsString() @Length(1, 120) eyebrow?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 220 }) @IsOptional() @IsString() @Length(1, 220) title?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 4000 }) @IsOptional() @IsString() @Length(1, 4000) description?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 120 }) @IsOptional() @IsString() @Length(1, 120) ctaLabel?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 500 }) @IsOptional() @IsString() @Length(1, 500) @Matches(/^(?:\/(?!\/)[^\s]*|https:\/\/[^\s]+|mailto:[^\s]+|tel:[^\s]+)$/i, { message: 'Use um caminho interno ou uma URL https, mailto ou tel.' }) ctaHref?: string | null;
  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 9999 }) @IsOptional() @IsInt() @Min(0) @Max(9999) sortOrder?: number;
  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' }) @IsOptional() @IsEnum(RecordStatus) status?: RecordStatus;
}

export class PaymentSettingsDto implements PaymentSettingsInput {
  @ApiPropertyOptional({ enum: PaymentEnvironment, enumName: 'PaymentEnvironment' }) @IsOptional() @IsEnum(PaymentEnvironment) environment?: PaymentEnvironment;
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 500 }) @IsOptional() @IsString() @Length(1, 500) accessToken?: string;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 255 }) @IsOptional() @IsString() @Length(1, 255) publicKey?: string | null;
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 500 }) @IsOptional() @IsString() @Length(1, 500) webhookSecret?: string;
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @IsBoolean() enabled?: boolean;
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @IsBoolean() enablePix?: boolean;
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @IsBoolean() enableCard?: boolean;
}

export class PaymentConnectionTestDto implements PaymentConnectionTestInput {
  @ApiPropertyOptional({ enum: PaymentEnvironment, enumName: 'PaymentEnvironment' }) @IsOptional() @IsEnum(PaymentEnvironment) environment?: PaymentEnvironment;
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 500 }) @IsOptional() @IsString() @Length(1, 500) accessToken?: string;
}

export class SmtpSettingsDto implements SmtpSettingsInput {
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 2, maxLength: 255 }) @IsOptional() @IsString() @Length(2, 255) host?: string | null;
  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 65535 }) @IsOptional() @IsInt() @Min(1) @Max(65535) port?: number;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 255 }) @IsOptional() @IsString() @Length(1, 255) username?: string | null;
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 500, format: 'password' }) @IsOptional() @IsString() @Length(1, 500) password?: string;
  @ApiPropertyOptional({ enum: SmtpSecurity, enumName: 'SmtpSecurity' }) @IsOptional() @IsEnum(SmtpSecurity) security?: SmtpSecurity;
  @ApiPropertyOptional({ type: String, nullable: true, format: 'email' }) @IsOptional() @IsEmail() fromEmail?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 160 }) @IsOptional() @IsString() @Length(1, 160) fromName?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, format: 'email' }) @IsOptional() @IsEmail() replyTo?: string | null;
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @IsBoolean() enabled?: boolean;
}

export class EmailTemplateDto implements EmailTemplateInput {
  @ApiProperty({ type: String, minLength: 1, maxLength: 255 }) @IsString() @Length(1, 255) subject!: string;
  @ApiProperty({ type: String, minLength: 1, maxLength: 100000 }) @IsString() @Length(1, 100000) htmlBody!: string;
  @ApiProperty({ type: String, minLength: 1, maxLength: 100000 }) @IsString() @Length(1, 100000) textBody!: string;
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @IsBoolean() enabled?: boolean;
}

export class NotificationPreferenceDto implements NotificationPreferenceInput {
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @IsBoolean() enabled?: boolean;
  @ApiPropertyOptional({ type: String, nullable: true, format: 'email' }) @IsOptional() @IsEmail() recipientOverride?: string | null;
}

export class TemplateRouteParamsDto {
  @ApiProperty({ enum: EmailEventKey, enumName: 'EmailEventKey' }) @IsEnum(EmailEventKey) key!: EmailEventKey;
  @ApiProperty({ type: String, minLength: 2, maxLength: 10, example: 'pt-BR' }) @IsString() @Length(2, 10) locale!: string;
}

export class NotificationRouteParamsDto {
  @ApiProperty({ enum: EmailEventKey, enumName: 'EmailEventKey' }) @IsEnum(EmailEventKey) eventKey!: EmailEventKey;
}

export class LegalSettingsDto implements Partial<LegalSettings> {
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 200 })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  companyName?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 32 })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(32)
  cnpj?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 200 })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  dpoContact?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 50000 })
  @SanitizeText({ multiline: true })
  @IsOptional()
  @IsString()
  @MaxLength(50000)
  privacyPolicyText?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 50000 })
  @SanitizeText({ multiline: true })
  @IsOptional()
  @IsString()
  @MaxLength(50000)
  termsText?: string | null;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @IsBoolean()
  approved?: boolean;
}
