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
import { IsEnum, IsInt, IsOptional, IsString, Length, Max, MaxLength, Min } from 'class-validator';
import { IsSafeUrl, SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import { CatalogService } from './catalog.service';

class AdminSegmentsQueryDto {
  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' })
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;
}

class CreateSegmentDto {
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

  @ApiPropertyOptional({ type: String, maxLength: 4000 })
  @SanitizeText({ multiline: true })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string;

  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 500 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  @IsSafeUrl({ allowRelative: true, allowHttp: true })
  imagePath?: string;

  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 9999 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  sortOrder?: number;

  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' })
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;
}

class UpdateSegmentDto {
  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 160 })
  @SanitizeText()
  @IsOptional()
  @IsString()
  @Length(2, 160)
  name?: string;

  @ApiPropertyOptional({ type: String, minLength: 2, maxLength: 191 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(2, 191)
  slug?: string;

  @ApiPropertyOptional({ type: String, maxLength: 4000 })
  @SanitizeText({ multiline: true })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string;

  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 500 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  @IsSafeUrl({ allowRelative: true, allowHttp: true })
  imagePath?: string;

  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 9999 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  sortOrder?: number;

  @ApiPropertyOptional({ enum: RecordStatus, enumName: 'RecordStatus' })
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;
}

@ApiTags('Admin — Segmentos')
@ApiAdminProtected(Permissions.PRODUCTS_WRITE)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.PRODUCTS_WRITE)
@Controller('admin/segments')
export class AdminSegmentsController {
  constructor(@Inject(CatalogService) private readonly catalogService: CatalogService) {}

  @Get()
  @ApiOperation({ summary: 'Listar segmentos (admin)' })
  @ApiOkResponse({ description: 'Lista de segmentos.' })
  list(@Query() query: AdminSegmentsQueryDto) {
    return this.catalogService.listSegments(query.status ?? null);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Obter segmento por ID' })
  @ApiOkResponse({ description: 'Dados do segmento.' })
  getOne(@Param('id') id: string) {
    return this.catalogService.getSegmentById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Criar segmento' })
  @ApiCreatedResponse({ description: 'Segmento criado.' })
  @ApiValidationError()
  create(@Body() body: CreateSegmentDto) {
    return this.catalogService.createSegment(body);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar segmento' })
  @ApiOkResponse({ description: 'Segmento atualizado.' })
  @ApiValidationError()
  update(@Param('id') id: string, @Body() body: UpdateSegmentDto) {
    return this.catalogService.updateSegment(id, body);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Arquivar segmento' })
  @ApiOkResponse({ description: 'Segmento arquivado.' })
  remove(@Param('id') id: string) {
    return this.catalogService.archiveSegment(id);
  }
}
