import { Body, Controller, Get, Headers, Inject, Param, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsEmail, IsInt, IsOptional, IsString, Length, Matches, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import type { Request, Response } from 'express';
import { IsValidPhone, SanitizeText } from '../../common/security/input-sanitization';
import { guestCookieOptions } from '../../common/security/cookie-options';
import { FeatureGuard, RequireFeature } from '../../common/features/feature-flags';
import { AuthenticatedUser } from '../auth/auth.service';
import { CheckoutService, CheckoutAddressInput } from './checkout.service';

export class CheckoutAddressDto implements CheckoutAddressInput {
  @IsOptional() @SanitizeText() @IsString() @Length(2, 160) recipientName?: string;
  @IsOptional() @SanitizeText() @IsString() @Length(2, 180) street?: string;
  @IsOptional() @SanitizeText() @IsString() @Length(1, 20) number?: string;
  @IsOptional() @SanitizeText() @IsString() @MaxLength(120) complement?: string;
  @IsOptional() @SanitizeText() @IsString() @Length(2, 120) district?: string;
  @IsOptional() @SanitizeText() @IsString() @Length(2, 120) city?: string;
  @IsOptional() @SanitizeText() @IsString() @Matches(/^[A-Za-z]{2}$/) state?: string;
  @IsOptional() @SanitizeText() @IsString() @Matches(/^\d{5}-?\d{3}$/) postalCode?: string;
  @IsOptional() @SanitizeText() @IsString() @MaxLength(30) @IsValidPhone() phone?: string;
}

export class PrepareCheckoutDto {
  @IsString() @Length(1, 191) cartId!: string;
  @IsEmail() @MaxLength(191) contactEmail!: string;
  @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) shippingCents?: number;
  @IsOptional() @IsString() @MaxLength(100) shippingMethodCode?: string;
  @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) shippingDays?: number;
  @IsOptional() @IsString() @MaxLength(80) couponCode?: string;
  @IsOptional() @ValidateNested() @Type(() => CheckoutAddressDto) shippingAddress?: CheckoutAddressDto;
  @IsOptional() @ValidateNested() @Type(() => CheckoutAddressDto) billingAddress?: CheckoutAddressDto;
}

export class QuoteCheckoutDto {
  @IsString() @Length(1, 191) cartId!: string;
  @IsOptional() @IsEmail() @MaxLength(191) contactEmail?: string;
  @IsOptional() @IsString() @MaxLength(80) couponCode?: string;
  @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) shippingCents?: number;
}

@UseGuards(FeatureGuard)
@RequireFeature('CHECKOUT')
@Controller('checkout')
export class CheckoutController {
  constructor(@Inject(CheckoutService) private readonly checkoutService: CheckoutService) {}

  @Post('prepare')
  async prepare(@Body() body: PrepareCheckoutDto, @Headers('idempotency-key') idempotencyKey: string, @Req() request: Request & { user?: AuthenticatedUser }, @Res({ passthrough: true }) response: Response) {
    const prepared = await this.checkoutService.prepare({ ...body, userId: request.user?.id }, idempotencyKey);
    response.cookie('je_checkout', prepared.orderPublicId, guestCookieOptions());
    return prepared;
  }

  @Post('quote')
  quote(@Body() body: QuoteCheckoutDto, @Req() request: Request & { user?: AuthenticatedUser }) {
    return this.checkoutService.quote({ ...body, userId: request.user?.id });
  }

  @Get(':publicId')
  get(@Param('publicId') publicId: string) {
    return this.checkoutService.get(publicId);
  }
}
