import { Controller, Get, Inject, Param, Query, UseGuards } from '@nestjs/common';
import { RecordStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { PostsService } from './posts.service';

export class PublicPostQueryDto {
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  category?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  categoryId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize?: number;
}

@UseGuards(PublicRateLimitGuard)
@Controller('posts')
export class PostsController {
  constructor(@Inject(PostsService) private readonly postsService: PostsService) {}

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get()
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
  listCategories() {
    return this.postsService.listCategories(RecordStatus.ACTIVE);
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get(':slug')
  getPost(@Param('slug') slug: string) {
    return this.postsService.getPostBySlug(slug, true);
  }
}
