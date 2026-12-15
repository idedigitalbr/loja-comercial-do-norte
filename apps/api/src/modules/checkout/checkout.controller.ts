import { Body, Controller, Get, Headers, Inject, Param, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiHeader, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsInt, IsOptional, IsString, Length, Matches, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import type { Request, Response } from 'express';
import { IsValidPhone, SanitizeText } from '../../common/security/input-sanitization';
import { guestCookieOptions } from '../../common/security/cookie-options';
import { FeatureGuard, RequireFeature } from '../../common/features/feature-flags';
import { AuthenticatedUser } from '../auth/auth.service';
import { ApiFeatureGated, ApiValidationError } from '../docs/openapi.dto';
import { CheckoutService, CheckoutAddressInput } from './checkout.service';

export class CheckoutAddressDto implements CheckoutAddressInput {
  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 160 }) @IsOptional() @SanitizeText() @IsString() @Length(2, 160) recipientName?: string;
  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 180 }) @IsOptional() @SanitizeText() @IsString() @Length(2, 180) street?: string;
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 20 }) @IsOptional() @SanitizeText() @IsString() @Length(1, 20) number?: string;
  @ApiPropertyOptional({ type: String, maxLength: 120 }) @IsOptional() @SanitizeText() @IsString() @MaxLength(120) complement?: string;
  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 120 }) @IsOptional() @SanitizeText() @IsString() @Length(2, 120) district?: string;
  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 120 }) @IsOptional() @SanitizeText() @IsString() @Length(2, 120) city?: string;
  @ApiPropertyOptional({ type: String, pattern: '^[A-Za-z]{2}$' }) @IsOptional() @SanitizeText() @IsString() @Matches(/^[A-Za-z]{2}$/) state?: string;
  @ApiPropertyOptional({ type: String, pattern: '^\\d{5}-?\\d{3}$' }) @IsOptional() @SanitizeText() @IsString() @Matches(/^\d{5}-?\d{3}$/) postalCode?: string;
  @ApiPropertyOptional({ type: String, maxLength: 30 }) @IsOptional() @SanitizeText() @IsString() @MaxLength(30) @IsValidPhone() phone?: string;
}

export class PrepareCheckoutDto {
  @ApiProperty({ type: String, minLength: 1, maxLength: 191 }) @IsString() @Length(1, 191) cartId!: string;
  @ApiProperty({ type: String, format: 'email', maxLength: 191 }) @IsEmail() @MaxLength(191) contactEmail!: string;
  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 2147483647 }) @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) shippingCents?: number;
  @ApiPropertyOptional({ type: String, maxLength: 100 }) @IsOptional() @IsString() @MaxLength(100) shippingMethodCode?: string;
  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 2147483647 }) @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) shippingDays?: number;
  @ApiPropertyOptional({ type: String, maxLength: 80 }) @IsOptional() @IsString() @MaxLength(80) couponCode?: string;
  @ApiPropertyOptional({ type: () => CheckoutAddressDto }) @IsOptional() @ValidateNested() @Type(() => CheckoutAddressDto) shippingAddress?: CheckoutAddressDto;
  @ApiPropertyOptional({ type: () => CheckoutAddressDto }) @IsOptional() @ValidateNested() @Type(() => CheckoutAddressDto) billingAddress?: CheckoutAddressDto;
}

export class QuoteCheckoutDto {
  @ApiProperty({ type: String, minLength: 1, maxLength: 191 }) @IsString() @Length(1, 191) cartId!: string;
  @ApiPropertyOptional({ type: String, format: 'email', maxLength: 191 }) @IsOptional() @IsEmail() @MaxLength(191) contactEmail?: string;
  @ApiPropertyOptional({ type: String, maxLength: 80 }) @IsOptional() @IsString() @MaxLength(80) couponCode?: string;
  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 2147483647 }) @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) shippingCents?: number;
}

@ApiTags('Feature-Gated — Checkout (Desabilitado na Fase 1)')
@ApiFeatureGated('FEATURE_CHECKOUT')
@UseGuards(FeatureGuard)
@RequireFeature('CHECKOUT')
@Controller('checkout')
export class CheckoutController {
  constructor(@Inject(CheckoutService) private readonly checkoutService: CheckoutService) {}

  @Post('prepare')
  @ApiHeader({ name: 'idempotency-key', required: false, description: 'Chave de idempotência para criação de pedido.' })
  @ApiOperation({ summary: 'Preparar pedido de checkout (requer FEATURE_CHECKOUT=true)' })
  @ApiCreatedResponse({ description: 'Pedido preparado.' })
  @ApiValidationError()
  async prepare(@Body() body: PrepareCheckoutDto, @Headers('idempotency-key') idempotencyKey: string, @Req() request: Request & { user?: AuthenticatedUser }, @Res({ passthrough: true }) response: Response) {
    const prepared = await this.checkoutService.prepare({ ...body, userId: request.user?.id }, idempotencyKey);
    response.cookie('je_checkout', prepared.orderPublicId, guestCookieOptions());
    return prepared;
  }

  @Post('quote')
  @ApiOperation({ summary: 'Simular totais de checkout (requer FEATURE_CHECKOUT=true)' })
  @ApiCreatedResponse({ description: 'Totais calculados.' })
  @ApiValidationError()
  quote(@Body() body: QuoteCheckoutDto, @Req() request: Request & { user?: AuthenticatedUser }) {
    return this.checkoutService.quote({ ...body, userId: request.user?.id });
  }

  @Get(':publicId')
  @ApiParam({ name: 'publicId', type: String })
  @ApiOperation({ summary: 'Consultar checkout preparado (requer FEATURE_CHECKOUT=true)' })
  @ApiOkResponse({ description: 'Dados do checkout.' })
  get(@Param('publicId') publicId: string) {
    return this.checkoutService.get(publicId);
  }
}
