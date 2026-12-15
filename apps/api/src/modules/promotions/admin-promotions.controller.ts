import { Body, Controller, Get, Inject, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { CouponDiscountType, CouponStatus } from '@prisma/client';
import { ArrayMaxSize, ArrayUnique, IsArray, IsBoolean, IsDateString, IsEnum, IsInt, IsOptional, IsString, Length, Matches, Max, MaxLength, Min } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import { PromotionsService } from './promotions.service';

export class CouponDto {
  @ApiProperty({ type: String, minLength: 1, maxLength: 80 }) @SanitizeText() @IsString() @Length(1, 80) code!: string;
  @ApiPropertyOptional({ type: String, maxLength: 1000 }) @IsOptional() @SanitizeText({ multiline: true }) @IsString() @MaxLength(1000) description?: string;
  @ApiPropertyOptional({ enum: CouponDiscountType, enumName: 'CouponDiscountType' }) @IsOptional() @IsEnum(CouponDiscountType) discountType?: CouponDiscountType;
  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 2147483647 }) @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) discountValue?: number;
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @IsBoolean() allowFreeShipping?: boolean;
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @IsBoolean() individualUse?: boolean;
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @IsBoolean() excludeSaleItems?: boolean;
  @ApiPropertyOptional({ type: String, format: 'date-time' }) @IsOptional() @IsDateString() startsAt?: string;
  @ApiPropertyOptional({ type: String, nullable: true, format: 'date-time' }) @IsOptional() @IsDateString() endsAt?: string | null;
  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 2147483647 }) @IsOptional() @IsInt() @Min(1) @Max(2_147_483_647) usageLimit?: number;
  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 2147483647 }) @IsOptional() @IsInt() @Min(1) @Max(2_147_483_647) perCustomerLimit?: number;
  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 2147483647 }) @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) minimumSubtotalCents?: number;
  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 2147483647 }) @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) maximumSubtotalCents?: number;
  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 2147483647 }) @IsOptional() @IsInt() @Min(1) @Max(2_147_483_647) maxEligibleItems?: number;
  @ApiPropertyOptional({ type: [String], maxItems: 500 }) @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) productIds?: string[];
  @ApiPropertyOptional({ type: [String], maxItems: 500 }) @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) excludedProductIds?: string[];
  @ApiPropertyOptional({ type: [String], maxItems: 500 }) @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) brandIds?: string[];
  @ApiPropertyOptional({ type: [String], maxItems: 500 }) @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) excludedBrandIds?: string[];
  @ApiPropertyOptional({ type: [String], maxItems: 500 }) @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) categoryIds?: string[];
  @ApiPropertyOptional({ type: [String], maxItems: 500 }) @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) excludedCategoryIds?: string[];
  @ApiPropertyOptional({ type: [String], maxItems: 500 }) @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @Matches(/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Z0-9*-]+\.)+[A-Z]{2,}$/i, { each: true }) @MaxLength(254, { each: true }) emailPatterns?: string[];
  @ApiPropertyOptional({ enum: CouponStatus, enumName: 'CouponStatus' }) @IsOptional() @IsEnum(CouponStatus) status?: CouponStatus;
}

@ApiTags('Admin — Promoções & Cupons')
@ApiAdminProtected(Permissions.PROMOTIONS_PUBLISH)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.PROMOTIONS_PUBLISH)
@Controller('admin/promotions')
export class AdminPromotionsController {
  constructor(@Inject(PromotionsService) private readonly promotionsService: PromotionsService) {}

  @Get('coupons')
  @ApiOperation({ summary: 'Listar cupons promocionais' })
  @ApiOkResponse({ description: 'Lista de cupons.' })
  listCoupons() {
    return this.promotionsService.listCoupons();
  }

  @Post('coupons')
  @ApiOperation({ summary: 'Criar cupom promocional' })
  @ApiCreatedResponse({ description: 'Cupom criado.' })
  @ApiValidationError()
  createCoupon(@Body() body: CouponDto) {
    return this.promotionsService.createCoupon({ ...body, startsAt: body.startsAt ? new Date(body.startsAt) : undefined, endsAt: body.endsAt === null ? null : body.endsAt ? new Date(body.endsAt) : undefined });
  }

  @Patch('coupons/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar cupom promocional' })
  @ApiOkResponse({ description: 'Cupom atualizado.' })
  @ApiValidationError()
  updateCoupon(@Param('id') id: string, @Body() body: CouponDto) {
    return this.promotionsService.updateCoupon(id, { ...body, startsAt: body.startsAt ? new Date(body.startsAt) : undefined, endsAt: body.endsAt === null ? null : body.endsAt ? new Date(body.endsAt) : undefined });
  }
}
