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
import { IsEnum, IsInt, IsOptional, IsString, Length, Max, MaxLength, Min } from 'class-validator';
import { IsSafeUrl, SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { CatalogService } from './catalog.service';

class AdminSegmentsQueryDto {
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;
}

class CreateSegmentDto {
  @SanitizeText()
  @IsString()
  @Length(2, 160)
  name!: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(2, 191)
  slug?: string;

  @SanitizeText({ multiline: true })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  @IsSafeUrl({ allowRelative: true, allowHttp: true })
  imagePath?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  sortOrder?: number;

  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;
}

class UpdateSegmentDto {
  @SanitizeText()
  @IsOptional()
  @IsString()
  @Length(2, 160)
  name?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(2, 191)
  slug?: string;

  @SanitizeText({ multiline: true })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  @IsSafeUrl({ allowRelative: true, allowHttp: true })
  imagePath?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  sortOrder?: number;

  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;
}

@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.PRODUCTS_WRITE)
@Controller('admin/segments')
export class AdminSegmentsController {
  constructor(@Inject(CatalogService) private readonly catalogService: CatalogService) {}

  @Get()
  list(@Query() query: AdminSegmentsQueryDto) {
    return this.catalogService.listSegments(query.status ?? null);
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.catalogService.getSegmentById(id);
  }

  @Post()
  create(@Body() body: CreateSegmentDto) {
    return this.catalogService.createSegment(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateSegmentDto) {
    return this.catalogService.updateSegment(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.catalogService.archiveSegment(id);
  }
}
