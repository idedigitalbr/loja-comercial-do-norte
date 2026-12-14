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
  @SanitizeText()
  @IsString()
  @Length(1, 80)
  id!: string;

  @IsEnum(['bot', 'user'])
  sender!: 'bot' | 'user';

  @SanitizeText({ multiline: true })
  @IsString()
  @MaxLength(2000)
  text!: string;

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
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(1024)
  sessionToken?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  publicId?: string;

  @SanitizeText()
  @IsString()
  @Length(2, 160)
  customerName!: string;

  @SanitizeText()
  @IsString()
  @MaxLength(40)
  @IsValidPhone()
  customerPhone!: string;

  @NormalizeOptionalEmail()
  @IsOptional()
  @IsEmail()
  @MaxLength(191)
  customerEmail?: string;

  @SanitizeText()
  @IsString()
  @Length(2, 100)
  preferredStore!: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  storeId?: string;

  @SanitizeText()
  @IsString()
  @Length(2, 200)
  subject!: string;

  @SanitizeText({ multiline: true, emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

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
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  publicId?: string;
}

export class UpdateLeadStageDto {
  @IsEnum(LeadStage)
  stage!: LeadStage;
}

export class AddLeadNoteDto {
  @SanitizeText({ multiline: true })
  @IsString()
  @Length(1, 2000)
  content!: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  authorName?: string;
}

export class ListCrmLeadsQueryDto {
  @IsOptional()
  @IsEnum(LeadStage)
  stage?: LeadStage;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  storeId?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  origin?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
}
