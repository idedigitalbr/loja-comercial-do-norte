import { Controller, Get, Inject, Param, Query, UseGuards } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { IsStringOrStringArray, SanitizeText } from '../../common/security/input-sanitization';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { ApiErrorResponseDto, ApiRateLimited, ApiValidationError } from '../docs/openapi.dto';
import { CatalogService } from './catalog.service';

export class PublicListProductsQueryDto {
  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ type: [String], description: 'ID ou lista de IDs de marcas.' })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  brandId?: string | string[];

  @ApiPropertyOptional({ type: [String], description: 'ID ou lista de IDs de categorias.' })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  categoryId?: string | string[];

  @ApiPropertyOptional({ type: [String], description: 'ID ou lista de IDs de segmentos.' })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  segmentId?: string | string[];

  @ApiPropertyOptional({ type: [String], description: 'ID ou lista de IDs de tags.' })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  tagId?: string | string[];

  @ApiPropertyOptional({ type: [String], description: 'Slug ou lista de slugs de marcas.' })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  brand?: string | string[];

  @ApiPropertyOptional({ type: [String], description: 'Slug ou lista de slugs de categorias.' })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  category?: string | string[];

  @ApiPropertyOptional({ type: [String], description: 'Slug ou lista de slugs de segmentos.' })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  segment?: string | string[];

  @ApiPropertyOptional({ type: [String], description: 'Slug ou lista de slugs de tags.' })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  tag?: string | string[];

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 200 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;
}

export class PublicSearchProductsQueryDto {
  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  brand?: string | string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  category?: string | string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  segment?: string | string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  tag?: string | string[];

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 10000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  page?: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;

  @ApiPropertyOptional({ type: String, enum: ['newest', 'name_asc', 'mais_vendidos'] })
  @IsOptional()
  @IsIn(['newest', 'name_asc', 'mais_vendidos'])
  sort?: string;

  @ApiPropertyOptional({ type: String, enum: ['0', '1', 'true', 'false'] })
  @IsOptional()
  @IsIn(['0', '1', 'true', 'false'])
  offer?: string;

  @ApiPropertyOptional({ type: String, enum: ['0', '1', 'true', 'false'] })
  @IsOptional()
  @IsIn(['0', '1', 'true', 'false'])
  oferta?: string;

  @ApiPropertyOptional({ type: String, pattern: '^\\d+(?:\\.\\d{1,2})?$', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^\d+(?:\.\d{1,2})?$/)
  precoMin?: string;

  @ApiPropertyOptional({ type: String, pattern: '^\\d+(?:\\.\\d{1,2})?$', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^\d+(?:\.\d{1,2})?$/)
  precoMax?: string;

  @ApiPropertyOptional({ type: String, enum: ['pronta_entrega', 'todas', ''] })
  @IsOptional()
  @IsIn(['pronta_entrega', 'todas', ''])
  entrega?: string;
}

export class PublicOffersQueryDto {
  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 200 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;
}

function parsePriceCents(value?: string): number | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 100) : undefined;
}

@ApiTags('Catálogo Público')
@ApiRateLimited()
@UseGuards(PublicRateLimitGuard)
@Controller('catalog')
export class CatalogController {
  constructor(@Inject(CatalogService) private readonly catalogService: CatalogService) {}

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('products')
  @ApiOperation({ summary: 'Listar produtos ativos do catálogo' })
  @ApiOkResponse({ description: 'Lista de produtos ativos.' })
  @ApiValidationError()
  listProducts(@Query() query: PublicListProductsQueryDto) {
    const { limit: rawLimit, ...rest } = query;
    if (rawLimit === undefined) {
      return this.catalogService.listProducts(rest);
    }
    const parsedLimit = Number(rawLimit);
    return this.catalogService.listProducts(
      Number.isFinite(parsedLimit) && parsedLimit > 0
        ? { ...rest, limit: Math.min(200, Math.trunc(parsedLimit)) }
        : rest,
    );
  }

  /** Busca paginada usada pelo storefront (server-side search/filtros). */
  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('products/search')
  @ApiOperation({ summary: 'Buscar produtos com paginação e facetas', description: 'Busca server-side usada pela vitrine `/loja`.' })
  @ApiOkResponse({ description: 'Resultados paginados, total e facetas disponíveis.' })
  @ApiValidationError()
  searchProducts(@Query() query: PublicSearchProductsQueryDto) {
    const onlyOffers =
      query.offer === '1' ||
      query.offer === 'true' ||
      query.oferta === '1' ||
      query.oferta === 'true';

    return this.catalogService.searchProducts({
      search: query.search,
      brand: query.brand,
      category: query.category,
      segment: query.segment,
      tag: query.tag,
      page: query.page !== undefined ? Number(query.page) : undefined,
      pageSize: query.pageSize !== undefined ? Number(query.pageSize) : undefined,
      sort:
        query.sort === 'name_asc'
          ? 'name_asc'
          : query.sort === 'mais_vendidos'
            ? 'mais_vendidos'
            : 'newest',
      onlyOffers,
      priceMinCents: parsePriceCents(query.precoMin),
      priceMaxCents: parsePriceCents(query.precoMax),
      inStock: query.entrega === 'pronta_entrega',
    });
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('products/:slug')
  @ApiParam({ name: 'slug', type: String })
  @ApiOperation({ summary: 'Obter detalhe do produto por slug' })
  @ApiOkResponse({ description: 'Detalhes completos do produto, variantes e mídias.' })
  @ApiNotFoundResponse({ type: ApiErrorResponseDto, description: 'Produto não encontrado.' })
  getProduct(@Param('slug') slug: string) {
    return this.catalogService.getProductBySlug(slug);
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('brands')
  @ApiOperation({ summary: 'Listar marcas ativas' })
  @ApiOkResponse({ description: 'Lista de marcas e submarcas.' })
  listBrands() {
    return this.catalogService.listBrands();
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('segments')
  @ApiOperation({ summary: 'Listar segmentos de mercado ativos' })
  @ApiOkResponse({ description: 'Lista de segmentos.' })
  listSegments() {
    return this.catalogService.listSegments();
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('tags')
  @ApiOperation({ summary: 'Listar tags ativas' })
  @ApiOkResponse({ description: 'Lista de tags.' })
  listTags() {
    return this.catalogService.listTags();
  }

  /** Ofertas com preço "de/por" vindo da variante (S3). */
  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('offers')
  @ApiOperation({ summary: 'Listar produtos em oferta' })
  @ApiOkResponse({ description: 'Lista de produtos com preço promocional.' })
  @ApiValidationError()
  listOffers(@Query() query: PublicOffersQueryDto) {
    return this.catalogService.listOffers(query.limit !== undefined ? Number(query.limit) : undefined);
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('categories')
  @ApiOperation({ summary: 'Listar categorias ativas' })
  @ApiOkResponse({ description: 'Árvore/lista de categorias.' })
  listCategories() {
    return this.catalogService.listCategories();
  }
}
