import { Body, Controller, Get, Headers, Inject, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsEmail, IsInt, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import type { Request } from 'express';
import { IsValidCpfCnpj, IsValidPhone, NormalizeOptionalEmail, SanitizeText } from '../../common/security/input-sanitization';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { AuthenticatedUser } from '../auth/auth.service';
import { QuotesService } from './quotes.service';

class QuoteItemDto {
  @IsString()
  @MaxLength(60)
  variantId!: string;

  @IsInt()
  @Min(1)
  @Max(999)
  quantity!: number;
}

export class CreateQuoteDto {
  @SanitizeText()
  @IsString()
  @MaxLength(160)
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

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  companyName?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  @IsValidCpfCnpj()
  document?: string;

  @SanitizeText({ multiline: true, emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  storeId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  preferredStore?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => QuoteItemDto)
  items!: QuoteItemDto[];

  @IsOptional()
  @IsString()
  @MaxLength(150)
  idempotencyKey?: string;
}

/**
 * Endpoints públicos da cotação: visitante não precisa de conta.
 * Não existe checkout, pagamento ou reserva de estoque neste fluxo.
 */
@UseGuards(PublicRateLimitGuard)
@Controller('quotes')
export class QuotesController {
  constructor(@Inject(QuotesService) private readonly quotesService: QuotesService) {}

  @PublicRateLimit({ limit: 10, windowMs: 60_000 })
  @Post()
  create(@Body() body: CreateQuoteDto, @Req() request: Request & { user?: AuthenticatedUser }) {
    return this.quotesService.create({ ...body, userId: request.user?.id });
  }

  @PublicRateLimit({ limit: 30, windowMs: 60_000 })
  @Get(':publicId')
  get(
    @Param('publicId') publicId: string,
    @Headers('authorization') authorization?: string,
    @Query('token') queryToken?: string,
  ) {
    const token = extractQuoteToken(authorization, queryToken);
    return this.quotesService.getPublic(publicId, token);
  }
}

function extractQuoteToken(authorization?: string, queryToken?: string): string | undefined {
  if (typeof authorization === 'string') {
    const match = authorization.trim().match(/^Bearer\s+(.+)$/i);
    if (match?.[1]?.trim()) return match[1].trim();
  }
  if (typeof queryToken === 'string' && queryToken.trim()) {
    return queryToken.trim();
  }
  return undefined;
}
