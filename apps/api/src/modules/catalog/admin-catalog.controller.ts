import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CatalogAuditHealth, PricingMode, ProductStockStatus, RecordStatus } from '@prisma/client';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsSafeUrl, SanitizeHtml, SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { CatalogService, ProductImageInput, ProductVariantInput } from './catalog.service';

class AdminListProductsQueryDto {
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;

  @IsOptional()
  @IsEnum(CatalogAuditHealth)
  health?: CatalogAuditHealth;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  issueCode?: string;
}

class AdminTaxonomyStatusQueryDto {
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;
}

class ProductVariantInputDto implements ProductVariantInput {
  @IsOptional() @IsString() @MaxLength(80) id?: string;
  @SanitizeText() @IsString() @Length(1, 100) sku!: string;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(160) variantName?: string | null;
  @IsOptional() @IsEnum(PricingMode) pricingMode?: PricingMode;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) priceCents?: number | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) compareAtPriceCents?: number | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(64) gtinRaw?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(64) gtinStatus?: string | null;
  @IsOptional() @IsBoolean() gtinValid?: boolean | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(120) manufacturerRef?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(32) ncm?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(80) color?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(120) sizeOrModel?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(120) capacityOrVolume?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(120) material?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(120) packagingRaw?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(80) packagingType?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(40) packagingUnit?: string | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) packagingFactor1?: number | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) packagingFactor2?: number | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) packagingTotalUnits?: number | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(80) reportedNetWeight?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(120) dimensionsRaw?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(120) internalDimensions?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(120) externalDimensions?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(80) diameterText?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(80) heightText?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(80) individualVolumeText?: string | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) weightGrams?: number | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) widthMm?: number | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) heightMm?: number | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) lengthMm?: number | null;
  @IsOptional() @IsInt() @Min(0) @Max(1000000) inventoryQuantity?: number;
  @IsOptional() @IsBoolean() manageStock?: boolean;
  @IsOptional() @IsEnum(ProductStockStatus) stockStatus?: ProductStockStatus;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) lowStockThreshold?: number | null;
  @IsOptional() @IsArray() @ArrayMaxSize(30) @IsString({ each: true }) @MaxLength(80, { each: true }) extraIssueCodes?: string[];
}

class ProductImageInputDto implements ProductImageInput {
  @SanitizeText() @IsString() @Length(1, 500) @IsSafeUrl({ allowRelative: true, allowHttp: true }) path!: string;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(255) altText?: string | null;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
  @IsOptional() @IsBoolean() isPrimary?: boolean;
  @IsOptional() @IsString() @MaxLength(80) variantId?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(40) imageStatus?: string | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(80) imageSourceMethod?: string | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) @Max(100) imageConfidence?: number | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(128) sha256?: string | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) widthPx?: number | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) heightPx?: number | null;
  @SanitizeText() @IsOptional() @IsString() @MaxLength(500) sourceOriginalPath?: string | null;
}

class ProductInputDto {
  @SanitizeText()
  @IsString()
  @Length(2, 220)
  name!: string;

  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  rawCatalogName?: string | null;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(2, 191)
  slug?: string;

  @SanitizeHtml()
  @IsOptional()
  @IsString()
  @MaxLength(50000)
  description?: string | null;

  @SanitizeHtml()
  @IsOptional()
  @IsString()
  @MaxLength(50000)
  rawDescription?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  brandId?: string | null;

  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  brandMatchNote?: string | null;

  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsInt()
  @Min(1)
  sourcePdfPage?: number | null;

  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsInt()
  @Min(1)
  sourcePrintedPage?: number | null;

  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(160)
  sourceSection?: string | null;

  @SanitizeText({ multiline: true })
  @IsOptional()
  @IsString()
  @MaxLength(20000)
  sourceRawText?: string | null;

  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsInt()
  @Min(0)
  @Max(100)
  auditConfidence?: number | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  extraIssueCodes?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  categoryIds?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  segmentIds?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  tagIds?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => ProductVariantInputDto)
  variants?: ProductVariantInputDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ProductImageInputDto)
  images?: ProductImageInputDto[];
}

class TaxonomyInputDto {
  @SanitizeText() @IsString() @Length(2, 160) name!: string;
  @SanitizeText({ emptyToUndefined: true }) @IsOptional() @IsString() @Length(2, 191) slug?: string;
  @IsOptional() @IsString() @MaxLength(80) parentId?: string;
  @SanitizeText({ multiline: true }) @IsOptional() @IsString() @MaxLength(4000) description?: string;
  @SanitizeText({ emptyToUndefined: true }) @IsOptional() @IsString() @Length(1, 500) @IsSafeUrl({ allowRelative: true, allowHttp: true }) imagePath?: string;
  @IsOptional() @IsEnum(RecordStatus) status?: RecordStatus;
}

@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.PRODUCTS_WRITE)
@Controller('admin/catalog')
export class AdminCatalogController {
  constructor(@Inject(CatalogService) private readonly catalogService: CatalogService) {}

  @Get('products')
  listProducts(@Query() query: AdminListProductsQueryDto) {
    return this.catalogService.listProducts({
      status: query.status ?? null,
      ...(query.health ? { health: query.health } : {}),
      ...(query.issueCode ? { issueCode: query.issueCode } : {}),
    });
  }

  @Get('products/:id')
  getProduct(@Param('id') id: string) {
    return this.catalogService.getProductById(id);
  }

  @Post('products')
  createProduct(@Body() body: ProductInputDto) {
    return this.catalogService.createProduct(body);
  }

  @Patch('products/:id')
  updateProduct(@Param('id') id: string, @Body() body: ProductInputDto) {
    return this.catalogService.updateProduct(id, body);
  }

  @Post('products/:id/publish')
  publishProduct(@Param('id') id: string) {
    return this.catalogService.publish(id);
  }

  @Post('products/:id/archive')
  archiveProduct(@Param('id') id: string) {
    return this.catalogService.archiveProduct(id);
  }

  @Get('brands')
  listBrands(@Query() query: AdminTaxonomyStatusQueryDto) {
    return this.catalogService.listBrands(query.status ?? null);
  }

  @Get('brands/:id')
  getBrand(@Param('id') id: string) {
    return this.catalogService.getBrandById(id);
  }

  @Post('brands')
  createBrand(@Body() body: TaxonomyInputDto) {
    return this.catalogService.createBrand(body);
  }

  @Patch('brands/:id')
  updateBrand(@Param('id') id: string, @Body() body: TaxonomyInputDto) {
    return this.catalogService.updateBrand(id, body);
  }

  @Post('brands/:id/archive')
  archiveBrand(@Param('id') id: string) {
    return this.catalogService.archiveBrand(id);
  }

  @Get('categories')
  listCategories(@Query() query: AdminTaxonomyStatusQueryDto) {
    return this.catalogService.listCategories(query.status ?? null);
  }

  @Post('categories')
  createCategory(@Body() body: TaxonomyInputDto) {
    return this.catalogService.createCategory(body);
  }

  @Patch('categories/:id')
  updateCategory(@Param('id') id: string, @Body() body: TaxonomyInputDto) {
    return this.catalogService.updateCategory(id, body);
  }

  @Post('categories/:id/archive')
  archiveCategory(@Param('id') id: string) {
    return this.catalogService.archiveCategory(id);
  }

  @Get('tags')
  listTags(@Query() query: AdminTaxonomyStatusQueryDto) {
    return this.catalogService.listTags(query.status ?? null);
  }

  @Get('tags/:id')
  getTag(@Param('id') id: string) {
    return this.catalogService.getTagById(id);
  }

  @Post('tags')
  createTag(@Body() body: TaxonomyInputDto) {
    return this.catalogService.createTag(body);
  }

  @Patch('tags/:id')
  updateTag(@Param('id') id: string, @Body() body: TaxonomyInputDto) {
    return this.catalogService.updateTag(id, body);
  }

  @Post('tags/:id/archive')
  archiveTag(@Param('id') id: string) {
    return this.catalogService.archiveTag(id);
  }
}
