import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LeadStage } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  Validate,
  ValidateNested,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import {
  IsValidPhone,
  NormalizeOptionalEmail,
  SanitizeText,
  sanitizePlainText,
} from '../../common/security/input-sanitization';

export class ChatMessageDto {
  @ApiProperty({ type: String, minLength: 1, maxLength: 80 })
  @SanitizeText()
  @IsString()
  @Length(1, 80)
  id!: string;

  @ApiProperty({ type: String, enum: ['bot', 'user'] })
  @IsEnum(['bot', 'user'])
  sender!: 'bot' | 'user';

  @ApiProperty({ type: String, maxLength: 2000 })
  @SanitizeText({ multiline: true })
  @IsString()
  @MaxLength(2000)
  text!: string;

  @ApiProperty({ type: String, maxLength: 64 })
  @SanitizeText()
  @IsString()
  @MaxLength(64)
  timestamp!: string;
}

@ValidatorConstraint({ name: 'conversationLogConstraint', async: false })
export class ConversationLogConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (value === undefined || value === null) return true;
    const isValidMsg = (m: unknown): boolean => {
      if (!m || typeof m !== 'object') return false;
      const msg = m as Record<string, unknown>;
      return (
        typeof msg.id === 'string' &&
        msg.id.length >= 1 &&
        msg.id.length <= 80 &&
        (msg.sender === 'bot' || msg.sender === 'user') &&
        typeof msg.text === 'string' &&
        msg.text.length <= 2000 &&
        typeof msg.timestamp === 'string' &&
        msg.timestamp.length <= 64
      );
    };
    if (Array.isArray(value)) {
      return value.length <= 100 && value.every(isValidMsg);
    }
    if (typeof value === 'object') {
      const obj = value as Record<string, unknown>;
      if (obj.messages !== undefined) {
        if (!Array.isArray(obj.messages) || obj.messages.length > 100 || !obj.messages.every(isValidMsg)) {
          return false;
        }
      }
      if (obj.ticketId !== undefined && (typeof obj.ticketId !== 'string' || obj.ticketId.length > 40)) return false;
      if (obj.title !== undefined && (typeof obj.title !== 'string' || obj.title.length > 200)) return false;
      if (obj.category !== undefined && (typeof obj.category !== 'string' || obj.category.length > 100)) return false;
      if (obj.status !== undefined && (typeof obj.status !== 'string' || obj.status.length > 40)) return false;
      if (obj.events !== undefined && (!Array.isArray(obj.events) || obj.events.length > 100)) return false;
      return true;
    }
    return false;
  }

  defaultMessage(): string {
    return 'conversationLog inválido ou excede o limite de 100 mensagens.';
  }
}

export class CreateCrmLeadDto {
  @ApiPropertyOptional({ type: String, maxLength: 1024, description: 'Token de sessão HMAC para atualizar conversa existente.' })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(1024)
  sessionToken?: string;

  @ApiPropertyOptional({ type: String, maxLength: 80 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  publicId?: string;

  @ApiProperty({ type: String, minLength: 2, maxLength: 160 })
  @SanitizeText()
  @IsString()
  @Length(2, 160)
  customerName!: string;

  @ApiProperty({ type: String, maxLength: 40 })
  @SanitizeText()
  @IsString()
  @MaxLength(40)
  @IsValidPhone()
  customerPhone!: string;

  @ApiPropertyOptional({ type: String, format: 'email', maxLength: 191 })
  @NormalizeOptionalEmail()
  @IsOptional()
  @IsEmail()
  @MaxLength(191)
  customerEmail?: string;

  @ApiProperty({ type: String, minLength: 2, maxLength: 100 })
  @SanitizeText()
  @IsString()
  @Length(2, 100)
  preferredStore!: string;

  @ApiPropertyOptional({ type: String, maxLength: 50 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  storeId?: string;

  @ApiProperty({ type: String, minLength: 2, maxLength: 200 })
  @SanitizeText()
  @IsString()
  @Length(2, 200)
  subject!: string;

  @ApiPropertyOptional({ type: String, maxLength: 2000 })
  @SanitizeText({ multiline: true, emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @ApiPropertyOptional({
    description: 'Histórico de mensagens do Chat Norti (array de até 100 mensagens ou objeto com messages/ticket).',
    type: [ChatMessageDto],
  })
  @IsOptional()
  @Validate(ConversationLogConstraint)
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.slice(0, 100).map((item) =>
        item && typeof item === 'object'
          ? {
              ...item,
              id: typeof item.id === 'string' ? sanitizePlainText(item.id) : item.id,
              text: typeof item.text === 'string' ? sanitizePlainText(item.text, { multiline: true }) : item.text,
              timestamp: typeof item.timestamp === 'string' ? sanitizePlainText(item.timestamp) : item.timestamp,
            }
          : item,
      );
    }
    return value;
  })
  conversationLog?: ChatMessageDto[] | Record<string, unknown>;
}

export class GetCrmLeadSessionQueryDto {
  @ApiPropertyOptional({ type: String, maxLength: 80 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  publicId?: string;
}

export class UpdateLeadStageDto {
  @ApiProperty({ enum: LeadStage, enumName: 'LeadStage' })
  @IsEnum(LeadStage)
  stage!: LeadStage;
}

export class AddLeadNoteDto {
  @ApiProperty({ type: String, minLength: 1, maxLength: 2000 })
  @SanitizeText({ multiline: true })
  @IsString()
  @Length(1, 2000)
  content!: string;

  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  authorName?: string;
}

export class ListCrmLeadsQueryDto {
  @ApiPropertyOptional({ enum: LeadStage, enumName: 'LeadStage' })
  @IsOptional()
  @IsEnum(LeadStage)
  stage?: LeadStage;

  @ApiPropertyOptional({ type: String, maxLength: 100 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  storeId?: string;

  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ type: String, maxLength: 40 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  origin?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
}
