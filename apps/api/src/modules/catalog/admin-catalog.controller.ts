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
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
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
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import { CatalogService, ProductImageInput, ProductVariantInput } from './catalog.service';

class AdminListProductsQueryDto {
  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' })
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;

  @ApiPropertyOptional({ enum: CatalogAuditHealth, enumName: 'CatalogAuditHealth' })
  @IsOptional()
  @IsEnum(CatalogAuditHealth)
  health?: CatalogAuditHealth;

  @ApiPropertyOptional({ type: String, maxLength: 80 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  issueCode?: string;
}

class AdminTaxonomyStatusQueryDto {
  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' })
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;
}

class ProductVariantInputDto implements ProductVariantInput {
  @ApiPropertyOptional({ type: String, maxLength: 80 }) @IsOptional() @IsString() @MaxLength(80) id?: string;
  @ApiProperty({ type: String, minLength: 1, maxLength: 100 }) @SanitizeText() @IsString() @Length(1, 100) sku!: string;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 160 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(160) variantName?: string | null;
  @ApiPropertyOptional({ enum: PricingMode, enumName: 'PricingMode' }) @IsOptional() @IsEnum(PricingMode) pricingMode?: PricingMode;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 0 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) priceCents?: number | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 0 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) compareAtPriceCents?: number | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 64 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(64) gtinRaw?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 64 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(64) gtinStatus?: string | null;
  @ApiPropertyOptional({ type: Boolean, nullable: true }) @IsOptional() @IsBoolean() gtinValid?: boolean | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 120 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(120) manufacturerRef?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 32 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(32) ncm?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 80 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(80) color?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 120 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(120) sizeOrModel?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 120 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(120) capacityOrVolume?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 120 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(120) material?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 120 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(120) packagingRaw?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 80 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(80) packagingType?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 40 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(40) packagingUnit?: string | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 0 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) packagingFactor1?: number | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 0 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) packagingFactor2?: number | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 0 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) packagingTotalUnits?: number | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 80 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(80) reportedNetWeight?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 120 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(120) dimensionsRaw?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 120 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(120) internalDimensions?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 120 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(120) externalDimensions?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 80 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(80) diameterText?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 80 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(80) heightText?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 80 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(80) individualVolumeText?: string | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 1 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) weightGrams?: number | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 1 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) widthMm?: number | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 1 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) heightMm?: number | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 1 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) lengthMm?: number | null;
  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 1000000 }) @IsOptional() @IsInt() @Min(0) @Max(1000000) inventoryQuantity?: number;
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @IsBoolean() manageStock?: boolean;
  @ApiPropertyOptional({ enum: ProductStockStatus, enumName: 'ProductStockStatus' }) @IsOptional() @IsEnum(ProductStockStatus) stockStatus?: ProductStockStatus;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 0 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) lowStockThreshold?: number | null;
  @ApiPropertyOptional({ type: [String], maxItems: 30 }) @IsOptional() @IsArray() @ArrayMaxSize(30) @IsString({ each: true }) @MaxLength(80, { each: true }) extraIssueCodes?: string[];
}

class ProductImageInputDto implements ProductImageInput {
  @ApiProperty({ type: String, minLength: 1, maxLength: 500 }) @SanitizeText() @IsString() @Length(1, 500) @IsSafeUrl({ allowRelative: true, allowHttp: true }) path!: string;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 255 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(255) altText?: string | null;
  @ApiPropertyOptional({ type: Number, minimum: 0 }) @IsOptional() @IsInt() @Min(0) sortOrder?: number;
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @IsBoolean() isPrimary?: boolean;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 80 }) @IsOptional() @IsString() @MaxLength(80) variantId?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 40 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(40) imageStatus?: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 80 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(80) imageSourceMethod?: string | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 0, maximum: 100 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(0) @Max(100) imageConfidence?: number | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 128 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(128) sha256?: string | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 1 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) widthPx?: number | null;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 1 }) @ValidateIf((_, value) => value !== undefined && value !== null) @IsInt() @Min(1) heightPx?: number | null;
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 500 }) @SanitizeText() @IsOptional() @IsString() @MaxLength(500) sourceOriginalPath?: string | null;
}

class ProductInputDto {
  @ApiProperty({ type: String, minLength: 2, maxLength: 220 })
  @SanitizeText()
  @IsString()
  @Length(2, 220)
  name!: string;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 255 })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  rawCatalogName?: string | null;

  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 191 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(2, 191)
  slug?: string;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 50000 })
  @SanitizeHtml()
  @IsOptional()
  @IsString()
  @MaxLength(50000)
  description?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 50000 })
  @SanitizeHtml()
  @IsOptional()
  @IsString()
  @MaxLength(50000)
  rawDescription?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 80 })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  brandId?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 255 })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  brandMatchNote?: string | null;

  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 1 })
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsInt()
  @Min(1)
  sourcePdfPage?: number | null;

  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 1 })
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsInt()
  @Min(1)
  sourcePrintedPage?: number | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 160 })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @MaxLength(160)
  sourceSection?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 20000 })
  @SanitizeText({ multiline: true })
  @IsOptional()
  @IsString()
  @MaxLength(20000)
  sourceRawText?: string | null;

  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 0, maximum: 100 })
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsInt()
  @Min(0)
  @Max(100)
  auditConfidence?: number | null;

  @ApiPropertyOptional({ type: [String], maxItems: 30 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  extraIssueCodes?: string[];

  @ApiPropertyOptional({ type: [String], maxItems: 50 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  categoryIds?: string[];

  @ApiPropertyOptional({ type: [String], maxItems: 50 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  segmentIds?: string[];

  @ApiPropertyOptional({ type: [String], maxItems: 50 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  tagIds?: string[];

  @ApiPropertyOptional({ type: [ProductVariantInputDto], maxItems: 100 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => ProductVariantInputDto)
  variants?: ProductVariantInputDto[];

  @ApiPropertyOptional({ type: [ProductImageInputDto], maxItems: 50 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ProductImageInputDto)
  images?: ProductImageInputDto[];
}

class TaxonomyInputDto {
  @ApiProperty({ type: String, minLength: 2, maxLength: 160 }) @SanitizeText() @IsString() @Length(2, 160) name!: string;
  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 191 }) @SanitizeText({ emptyToUndefined: true }) @IsOptional() @IsString() @Length(2, 191) slug?: string;
  @ApiPropertyOptional({ type: String, maxLength: 80 }) @IsOptional() @IsString() @MaxLength(80) parentId?: string;
  @ApiPropertyOptional({ type: String, maxLength: 4000 }) @SanitizeText({ multiline: true }) @IsOptional() @IsString() @MaxLength(4000) description?: string;
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 500 }) @SanitizeText({ emptyToUndefined: true }) @IsOptional() @IsString() @Length(1, 500) @IsSafeUrl({ allowRelative: true, allowHttp: true }) imagePath?: string;
  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' }) @IsOptional() @IsEnum(RecordStatus) status?: RecordStatus;
}

@ApiTags('Admin — Catálogo')
@ApiAdminProtected(Permissions.PRODUCTS_WRITE)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.PRODUCTS_WRITE)
@Controller('admin/catalog')
export class AdminCatalogController {
  constructor(@Inject(CatalogService) private readonly catalogService: CatalogService) {}

  @Get('products')
  @ApiOperation({ summary: 'Listar produtos (admin)' })
  @ApiOkResponse({ description: 'Lista de produtos com filtros de status e saúde de auditoria.' })
  listProducts(@Query() query: AdminListProductsQueryDto) {
    return this.catalogService.listProducts({
      status: query.status ?? null,
      ...(query.health ? { health: query.health } : {}),
      ...(query.issueCode ? { issueCode: query.issueCode } : {}),
    });
  }

  @Get('products/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Obter produto por ID (admin)' })
  @ApiOkResponse({ description: 'Produto completo.' })
  getProduct(@Param('id') id: string) {
    return this.catalogService.getProductById(id);
  }

  @Post('products')
  @ApiOperation({ summary: 'Criar produto (admin)' })
  @ApiCreatedResponse({ description: 'Produto criado.' })
  @ApiValidationError()
  createProduct(@Body() body: ProductInputDto) {
    return this.catalogService.createProduct(body);
  }

  @Patch('products/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar produto (admin)' })
  @ApiOkResponse({ description: 'Produto atualizado.' })
  @ApiValidationError()
  updateProduct(@Param('id') id: string, @Body() body: ProductInputDto) {
    return this.catalogService.updateProduct(id, body);
  }

  @Post('products/:id/publish')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Publicar produto (exige nome, foto principal e SKU)' })
  @ApiCreatedResponse({ description: 'Produto publicado.' })
  publishProduct(@Param('id') id: string) {
    return this.catalogService.publish(id);
  }

  @Post('products/:id/archive')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Arquivar produto' })
  @ApiCreatedResponse({ description: 'Produto arquivado.' })
  archiveProduct(@Param('id') id: string) {
    return this.catalogService.archiveProduct(id);
  }

  @Get('brands')
  @ApiOperation({ summary: 'Listar marcas (admin)' })
  @ApiOkResponse({ description: 'Lista de marcas.' })
  listBrands(@Query() query: AdminTaxonomyStatusQueryDto) {
    return this.catalogService.listBrands(query.status ?? null);
  }

  @Get('brands/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Obter marca por ID' })
  @ApiOkResponse({ description: 'Dados da marca.' })
  getBrand(@Param('id') id: string) {
    return this.catalogService.getBrandById(id);
  }

  @Post('brands')
  @ApiOperation({ summary: 'Criar marca' })
  @ApiCreatedResponse({ description: 'Marca criada.' })
  @ApiValidationError()
  createBrand(@Body() body: TaxonomyInputDto) {
    return this.catalogService.createBrand(body);
  }

  @Patch('brands/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar marca' })
  @ApiOkResponse({ description: 'Marca atualizada.' })
  @ApiValidationError()
  updateBrand(@Param('id') id: string, @Body() body: TaxonomyInputDto) {
    return this.catalogService.updateBrand(id, body);
  }

  @Post('brands/:id/archive')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Arquivar marca' })
  @ApiCreatedResponse({ description: 'Marca arquivada.' })
  archiveBrand(@Param('id') id: string) {
    return this.catalogService.archiveBrand(id);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Listar categorias (admin)' })
  @ApiOkResponse({ description: 'Lista de categorias.' })
  listCategories(@Query() query: AdminTaxonomyStatusQueryDto) {
    return this.catalogService.listCategories(query.status ?? null);
  }

  @Post('categories')
  @ApiOperation({ summary: 'Criar categoria' })
  @ApiCreatedResponse({ description: 'Categoria criada.' })
  @ApiValidationError()
  createCategory(@Body() body: TaxonomyInputDto) {
    return this.catalogService.createCategory(body);
  }

  @Patch('categories/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar categoria' })
  @ApiOkResponse({ description: 'Categoria atualizada.' })
  @ApiValidationError()
  updateCategory(@Param('id') id: string, @Body() body: TaxonomyInputDto) {
    return this.catalogService.updateCategory(id, body);
  }

  @Post('categories/:id/archive')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Arquivar categoria' })
  @ApiCreatedResponse({ description: 'Categoria arquivada.' })
  archiveCategory(@Param('id') id: string) {
    return this.catalogService.archiveCategory(id);
  }

  @Get('tags')
  @ApiOperation({ summary: 'Listar tags (admin)' })
  @ApiOkResponse({ description: 'Lista de tags.' })
  listTags(@Query() query: AdminTaxonomyStatusQueryDto) {
    return this.catalogService.listTags(query.status ?? null);
  }

  @Get('tags/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Obter tag por ID' })
  @ApiOkResponse({ description: 'Dados da tag.' })
  getTag(@Param('id') id: string) {
    return this.catalogService.getTagById(id);
  }

  @Post('tags')
  @ApiOperation({ summary: 'Criar tag' })
  @ApiCreatedResponse({ description: 'Tag criada.' })
  @ApiValidationError()
  createTag(@Body() body: TaxonomyInputDto) {
    return this.catalogService.createTag(body);
  }

  @Patch('tags/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar tag' })
  @ApiOkResponse({ description: 'Tag atualizada.' })
  @ApiValidationError()
  updateTag(@Param('id') id: string, @Body() body: TaxonomyInputDto) {
    return this.catalogService.updateTag(id, body);
  }

  @Post('tags/:id/archive')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Arquivar tag' })
  @ApiCreatedResponse({ description: 'Tag arquivada.' })
  archiveTag(@Param('id') id: string) {
    return this.catalogService.archiveTag(id);
  }
}
