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
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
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
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import { PostsService } from './posts.service';

class AdminPostsQueryDto {
  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' })
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;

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

class AdminPostCategoriesQueryDto {
  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' })
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;
}

class PostInputDto {
  @ApiProperty({ type: String, minLength: 2, maxLength: 255 })
  @SanitizeText()
  @IsString()
  @Length(2, 255)
  title!: string;

  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 191 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(2, 191)
  slug?: string;

  @ApiPropertyOptional({ type: String, maxLength: 1000 })
  @SanitizeText({ multiline: true, emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  excerpt?: string;

  @ApiProperty({ type: String, maxLength: 100000 })
  @SanitizeHtml()
  @IsString()
  @MaxLength(100000)
  content!: string;

  @ApiPropertyOptional({ type: String, maxLength: 500 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @IsSafeUrl({ allowRelative: true, allowHttp: true })
  coverUrl?: string;

  @ApiPropertyOptional({ type: String, maxLength: 500 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @IsSafeUrl({ allowRelative: false, allowHttp: true })
  videoUrl?: string;

  @ApiPropertyOptional({ type: String, maxLength: 30 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  videoDuration?: string;

  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  authorName?: string;

  @ApiPropertyOptional({ type: [String], maxItems: 20 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  badges?: string[];

  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' })
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;

  @ApiPropertyOptional({ type: String, maxLength: 80 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  categoryId?: string;

  @ApiPropertyOptional({ type: String, format: 'date-time' })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;
}

class PostCategoryInputDto {
  @ApiProperty({ type: String, minLength: 2, maxLength: 160 })
  @SanitizeText()
  @IsString()
  @Length(2, 160)
  name!: string;

  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 191 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(2, 191)
  slug?: string;

  @ApiPropertyOptional({ type: String, maxLength: 2000 })
  @SanitizeText({ multiline: true, emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' })
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;

  @ApiPropertyOptional({ type: Number, minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

@ApiTags('Admin — Conteúdo (Posts & Categorias)')
@ApiAdminProtected(Permissions.SETTINGS_MANAGE)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.SETTINGS_MANAGE)
@Controller('admin/posts')
export class AdminPostsController {
  constructor(@Inject(PostsService) private readonly postsService: PostsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar posts (admin)' })
  @ApiOkResponse({ description: 'Lista paginada de posts.' })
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
  @ApiOperation({ summary: 'Listar categorias de posts (admin)' })
  @ApiOkResponse({ description: 'Lista de categorias.' })
  listCategories(@Query() query: AdminPostCategoriesQueryDto) {
    return this.postsService.listCategories(query.status);
  }

  @Get('categories/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Obter categoria de post por ID' })
  @ApiOkResponse({ description: 'Dados da categoria.' })
  getCategory(@Param('id') id: string) {
    return this.postsService.getCategoryById(id);
  }

  @Post('categories')
  @ApiOperation({ summary: 'Criar categoria de post' })
  @ApiCreatedResponse({ description: 'Categoria criada.' })
  @ApiValidationError()
  createCategory(@Body() body: PostCategoryInputDto) {
    return this.postsService.createCategory(body);
  }

  @Patch('categories/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar categoria de post' })
  @ApiOkResponse({ description: 'Categoria atualizada.' })
  @ApiValidationError()
  updateCategory(@Param('id') id: string, @Body() body: PostCategoryInputDto) {
    return this.postsService.updateCategory(id, body);
  }

  @Delete('categories/:id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Excluir categoria de post' })
  @ApiOkResponse({ description: 'Categoria removida.' })
  deleteCategory(@Param('id') id: string) {
    return this.postsService.deleteCategory(id);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Obter post por ID (admin)' })
  @ApiOkResponse({ description: 'Dados do post.' })
  getPost(@Param('id') id: string) {
    return this.postsService.getPostById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Criar post' })
  @ApiCreatedResponse({ description: 'Post criado.' })
  @ApiValidationError()
  createPost(@Body() body: PostInputDto) {
    return this.postsService.createPost(body);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar post' })
  @ApiOkResponse({ description: 'Post atualizado.' })
  @ApiValidationError()
  updatePost(@Param('id') id: string, @Body() body: PostInputDto) {
    return this.postsService.updatePost(id, body);
  }

  @Post(':id/archive')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Arquivar post' })
  @ApiCreatedResponse({ description: 'Post arquivado.' })
  archivePost(@Param('id') id: string) {
    return this.postsService.archivePost(id);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Excluir post' })
  @ApiOkResponse({ description: 'Post excluído.' })
  deletePost(@Param('id') id: string) {
    return this.postsService.deletePost(id);
  }
}
