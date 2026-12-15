import { Body, Controller, Get, Headers, Inject, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiQuery, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsEmail, IsInt, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import type { Request } from 'express';
import { IsValidCpfCnpj, IsValidPhone, NormalizeOptionalEmail, SanitizeText } from '../../common/security/input-sanitization';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { AuthenticatedUser } from '../auth/auth.service';
import { ApiErrorResponseDto, ApiRateLimited, ApiValidationError } from '../docs/openapi.dto';
import { QuotesService } from './quotes.service';

class QuoteItemDto {
  @ApiProperty({ type: String, maxLength: 60 })
  @IsString()
  @MaxLength(60)
  variantId!: string;

  @ApiProperty({ type: Number, minimum: 1, maximum: 999 })
  @IsInt()
  @Min(1)
  @Max(999)
  quantity!: number;
}

export class CreateQuoteDto {
  @ApiProperty({ type: String, maxLength: 160 })
  @SanitizeText()
  @IsString()
  @MaxLength(160)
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

  @ApiPropertyOptional({ type: String, maxLength: 160 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  companyName?: string;

  @ApiPropertyOptional({ type: String, maxLength: 30, description: 'CPF ou CNPJ válido.' })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  @IsValidCpfCnpj()
  document?: string;

  @ApiPropertyOptional({ type: String, maxLength: 2000 })
  @SanitizeText({ multiline: true, emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @ApiPropertyOptional({ type: String, maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  storeId?: string;

  @ApiPropertyOptional({ type: String, maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  preferredStore?: string;

  @ApiProperty({ type: [QuoteItemDto], minItems: 1, maxItems: 50 })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => QuoteItemDto)
  items!: QuoteItemDto[];

  @ApiPropertyOptional({ type: String, maxLength: 150, description: 'Chave de idempotência para evitar duplicidade de cotações.' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  idempotencyKey?: string;
}

/**
 * Endpoints públicos da cotação: visitante não precisa de conta.
 * Não existe checkout, pagamento ou reserva de estoque neste fluxo.
 */
@ApiTags('Cotações Públicas')
@ApiRateLimited()
@UseGuards(PublicRateLimitGuard)
@Controller('quotes')
export class QuotesController {
  constructor(@Inject(QuotesService) private readonly quotesService: QuotesService) {}

  @PublicRateLimit({ limit: 10, windowMs: 60_000 })
  @Post()
  @ApiOperation({
    summary: 'Criar solicitação de cotação',
    description: 'Cria cotação pública (sem checkout/pagamento), vincula/cria lead no CRM e retorna `publicId` + `accessToken` HMAC-SHA256. Rate limit: 10 req / min.',
  })
  @ApiCreatedResponse({ description: 'Cotação criada com sucesso.' })
  @ApiValidationError()
  create(@Body() body: CreateQuoteDto, @Req() request: Request & { user?: AuthenticatedUser }) {
    return this.quotesService.create({ ...body, userId: request.user?.id });
  }

  @PublicRateLimit({ limit: 30, windowMs: 60_000 })
  @Get(':publicId')
  @ApiBearerAuth('quoteToken')
  @ApiParam({ name: 'publicId', type: String })
  @ApiQuery({ name: 'token', required: false, type: String, description: 'Token HMAC alternativo ao header Authorization: Bearer.' })
  @ApiOperation({
    summary: 'Consultar cotação pública por protocolo',
    description: 'Exige `accessToken` HMAC-SHA256 válido via `Authorization: Bearer <token>` ou query `?token=`. Rate limit: 30 req / min.',
  })
  @ApiOkResponse({ description: 'Resumo público da cotação.' })
  @ApiUnauthorizedResponse({ type: ApiErrorResponseDto, description: 'Token de acesso ausente ou inválido.' })
  @ApiNotFoundResponse({ type: ApiErrorResponseDto, description: 'Cotação não encontrada.' })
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
