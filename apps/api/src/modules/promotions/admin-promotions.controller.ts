import { Body, Controller, Get, Inject, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { CouponDiscountType, CouponStatus } from '@prisma/client';
import { ArrayMaxSize, ArrayUnique, IsArray, IsBoolean, IsDateString, IsEnum, IsInt, IsOptional, IsString, Length, Matches, Max, MaxLength, Min } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { PromotionsService } from './promotions.service';

export class CouponDto {
  @SanitizeText() @IsString() @Length(1, 80) code!: string;
  @IsOptional() @SanitizeText({ multiline: true }) @IsString() @MaxLength(1000) description?: string;
  @IsOptional() @IsEnum(CouponDiscountType) discountType?: CouponDiscountType;
  @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) discountValue?: number;
  @IsOptional() @IsBoolean() allowFreeShipping?: boolean;
  @IsOptional() @IsBoolean() individualUse?: boolean;
  @IsOptional() @IsBoolean() excludeSaleItems?: boolean;
  @IsOptional() @IsDateString() startsAt?: string;
  @IsOptional() @IsDateString() endsAt?: string | null;
  @IsOptional() @IsInt() @Min(1) @Max(2_147_483_647) usageLimit?: number;
  @IsOptional() @IsInt() @Min(1) @Max(2_147_483_647) perCustomerLimit?: number;
  @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) minimumSubtotalCents?: number;
  @IsOptional() @IsInt() @Min(0) @Max(2_147_483_647) maximumSubtotalCents?: number;
  @IsOptional() @IsInt() @Min(1) @Max(2_147_483_647) maxEligibleItems?: number;
  @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) productIds?: string[];
  @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) excludedProductIds?: string[];
  @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) brandIds?: string[];
  @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) excludedBrandIds?: string[];
  @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) categoryIds?: string[];
  @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @MaxLength(191, { each: true }) excludedCategoryIds?: string[];
  @IsOptional() @IsArray() @ArrayMaxSize(500) @ArrayUnique() @IsString({ each: true }) @Matches(/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Z0-9*-]+\.)+[A-Z]{2,}$/i, { each: true }) @MaxLength(254, { each: true }) emailPatterns?: string[];
  @IsOptional() @IsEnum(CouponStatus) status?: CouponStatus;
}

@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.PROMOTIONS_PUBLISH)
@Controller('admin/promotions')
export class AdminPromotionsController {
  constructor(@Inject(PromotionsService) private readonly promotionsService: PromotionsService) {}

  @Get('coupons')
  listCoupons() {
    return this.promotionsService.listCoupons();
  }

  @Post('coupons')
  createCoupon(@Body() body: CouponDto) {
    return this.promotionsService.createCoupon({ ...body, startsAt: body.startsAt ? new Date(body.startsAt) : undefined, endsAt: body.endsAt === null ? null : body.endsAt ? new Date(body.endsAt) : undefined });
  }

  @Patch('coupons/:id')
  updateCoupon(@Param('id') id: string, @Body() body: CouponDto) {
    return this.promotionsService.updateCoupon(id, { ...body, startsAt: body.startsAt ? new Date(body.startsAt) : undefined, endsAt: body.endsAt === null ? null : body.endsAt ? new Date(body.endsAt) : undefined });
  }
}
