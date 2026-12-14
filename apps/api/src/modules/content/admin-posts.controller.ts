import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RecordStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { IsSafeUrl, SanitizeHtml, SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { PostsService } from './posts.service';

class AdminPostsQueryDto {
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;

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

class AdminPostCategoriesQueryDto {
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;
}

class PostInputDto {
  @SanitizeText()
  @IsString()
  @Length(2, 255)
  title!: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(2, 191)
  slug?: string;

  @SanitizeText({ multiline: true, emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  excerpt?: string;

  @SanitizeHtml()
  @IsString()
  @MaxLength(100000)
  content!: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @IsSafeUrl({ allowRelative: true, allowHttp: true })
  coverUrl?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @IsSafeUrl({ allowRelative: false, allowHttp: true })
  videoUrl?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  videoDuration?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  authorName?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  badges?: string[];

  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  categoryId?: string;

  @IsOptional()
  @IsDateString()
  publishedAt?: string;
}

class PostCategoryInputDto {
  @SanitizeText()
  @IsString()
  @Length(2, 160)
  name!: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(2, 191)
  slug?: string;

  @SanitizeText({ multiline: true, emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.SETTINGS_MANAGE)
@Controller('admin/posts')
export class AdminPostsController {
  constructor(@Inject(PostsService) private readonly postsService: PostsService) {}

  @Get()
  listPosts(@Query() query: AdminPostsQueryDto) {
    return this.postsService.listPosts({
      search: query.search,
      status: query.status,
      categoryId: query.categoryId,
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 20,
    });
  }

  @Get('categories')
  listCategories(@Query() query: AdminPostCategoriesQueryDto) {
    return this.postsService.listCategories(query.status);
  }

  @Get('categories/:id')
  getCategory(@Param('id') id: string) {
    return this.postsService.getCategoryById(id);
  }

  @Post('categories')
  createCategory(@Body() body: PostCategoryInputDto) {
    return this.postsService.createCategory(body);
  }

  @Patch('categories/:id')
  updateCategory(@Param('id') id: string, @Body() body: PostCategoryInputDto) {
    return this.postsService.updateCategory(id, body);
  }

  @Delete('categories/:id')
  deleteCategory(@Param('id') id: string) {
    return this.postsService.deleteCategory(id);
  }

  @Get(':id')
  getPost(@Param('id') id: string) {
    return this.postsService.getPostById(id);
  }

  @Post()
  createPost(@Body() body: PostInputDto) {
    return this.postsService.createPost(body);
  }

  @Patch(':id')
  updatePost(@Param('id') id: string, @Body() body: PostInputDto) {
    return this.postsService.updatePost(id, body);
  }

  @Post(':id/archive')
  archivePost(@Param('id') id: string) {
    return this.postsService.archivePost(id);
  }

  @Delete(':id')
  deletePost(@Param('id') id: string) {
    return this.postsService.deletePost(id);
  }
}
