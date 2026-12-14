import { Controller, Get, Inject, Param, Query, UseGuards } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { IsStringOrStringArray, SanitizeText } from '../../common/security/input-sanitization';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { CatalogService } from './catalog.service';

export class PublicListProductsQueryDto {
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  brandId?: string | string[];

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  categoryId?: string | string[];

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  segmentId?: string | string[];

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  tagId?: string | string[];

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  brand?: string | string[];

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  category?: string | string[];

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  segment?: string | string[];

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  tag?: string | string[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;
}

export class PublicSearchProductsQueryDto {
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  brand?: string | string[];

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  category?: string | string[];

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  segment?: string | string[];

  @IsOptional()
  @IsStringOrStringArray({ maxItems: 30, maxLength: 120 })
  tag?: string | string[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;

  @IsOptional()
  @IsIn(['newest', 'name_asc', 'mais_vendidos'])
  sort?: string;

  @IsOptional()
  @IsIn(['0', '1', 'true', 'false'])
  offer?: string;

  @IsOptional()
  @IsIn(['0', '1', 'true', 'false'])
  oferta?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^\d+(?:\.\d{1,2})?$/)
  precoMin?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^\d+(?:\.\d{1,2})?$/)
  precoMax?: string;

  @IsOptional()
  @IsIn(['pronta_entrega', 'todas', ''])
  entrega?: string;
}

export class PublicOffersQueryDto {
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

@UseGuards(PublicRateLimitGuard)
@Controller('catalog')
export class CatalogController {
  constructor(@Inject(CatalogService) private readonly catalogService: CatalogService) {}

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('products')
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
  getProduct(@Param('slug') slug: string) {
    return this.catalogService.getProductBySlug(slug);
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('brands')
  listBrands() {
    return this.catalogService.listBrands();
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('segments')
  listSegments() {
    return this.catalogService.listSegments();
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('tags')
  listTags() {
    return this.catalogService.listTags();
  }

  /** Ofertas com preço "de/por" vindo da variante (S3). */
  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('offers')
  listOffers(@Query() query: PublicOffersQueryDto) {
    return this.catalogService.listOffers(query.limit !== undefined ? Number(query.limit) : undefined);
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('categories')
  listCategories() {
    return this.catalogService.listCategories();
  }
}
