import { Controller, Get, Inject, Param, Query, UseGuards } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { RecordStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { ApiErrorResponseDto, ApiRateLimited } from '../docs/openapi.dto';
import { PostsService } from './posts.service';

export class PublicPostQueryDto {
  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  category?: string;

  @ApiPropertyOptional({ type: String, maxLength: 80 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  categoryId?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize?: number;
}

@ApiTags('Conteúdo Público (Blog & Eventos)')
@ApiRateLimited()
@UseGuards(PublicRateLimitGuard)
@Controller('posts')
export class PostsController {
  constructor(@Inject(PostsService) private readonly postsService: PostsService) {}

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get()
  @ApiOperation({ summary: 'Listar posts ativos do blog Explica Aí Nort' })
  @ApiOkResponse({ description: 'Lista paginada de posts publicados.' })
  listPosts(@Query() query: PublicPostQueryDto) {
    return this.postsService.listPosts({
      search: query.search,
      category: query.category,
      categoryId: query.categoryId,
      status: RecordStatus.ACTIVE,
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 12,
    });
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get('categories')
  @ApiOperation({ summary: 'Listar categorias de posts ativas' })
  @ApiOkResponse({ description: 'Lista de categorias.' })
  listCategories() {
    return this.postsService.listCategories(RecordStatus.ACTIVE);
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get(':slug')
  @ApiParam({ name: 'slug', type: String })
  @ApiOperation({ summary: 'Obter post publicado por slug' })
  @ApiOkResponse({ description: 'Conteúdo completo do post.' })
  @ApiNotFoundResponse({ type: ApiErrorResponseDto, description: 'Post não encontrado.' })
  getPost(@Param('slug') slug: string) {
    return this.postsService.getPostBySlug(slug, true);
  }
}
