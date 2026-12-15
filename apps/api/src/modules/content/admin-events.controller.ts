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
import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Length, MaxLength, Min } from 'class-validator';
import { IsSafeUrl, SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import { EventsService } from './events.service';

class AdminEventsQueryDto {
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
}

class EventInputDto {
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

  @ApiPropertyOptional({ type: String, maxLength: 255 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  subtitle?: string;

  @ApiProperty({ type: String, maxLength: 20000 })
  @SanitizeText({ multiline: true })
  @IsString()
  @MaxLength(20000)
  description!: string;

  @ApiPropertyOptional({ type: String, maxLength: 500 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @IsSafeUrl({ allowRelative: true, allowHttp: true })
  posterUrl?: string;

  @ApiPropertyOptional({ type: String, format: 'date-time', maxLength: 64 })
  @IsOptional()
  @IsDateString()
  @MaxLength(64)
  eventDate?: string;

  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  eventDateText?: string;

  @ApiPropertyOptional({ type: String, maxLength: 64 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  eventTime?: string;

  @ApiPropertyOptional({ type: String, maxLength: 160 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  location?: string;

  @ApiPropertyOptional({ type: String, maxLength: 255 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  locationAddress?: string;

  @ApiPropertyOptional({ type: String, maxLength: 160 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  instructor?: string;

  @ApiPropertyOptional({ type: String, maxLength: 60 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  badge?: string;

  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  ctaLabel?: string;

  @ApiPropertyOptional({ type: String, maxLength: 500 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @IsSafeUrl({ allowRelative: true, allowHttp: true, allowMailtoTel: true })
  ctaUrl?: string;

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

@ApiTags('Admin — Conteúdo (Eventos & Workshops)')
@ApiAdminProtected(Permissions.SETTINGS_MANAGE)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.SETTINGS_MANAGE)
@Controller('admin/events')
export class AdminEventsController {
  constructor(@Inject(EventsService) private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar eventos (admin)' })
  @ApiOkResponse({ description: 'Lista de eventos.' })
  listEvents(@Query() query: AdminEventsQueryDto) {
    return this.eventsService.listEvents({ search: query.search, status: query.status });
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Obter evento por ID (admin)' })
  @ApiOkResponse({ description: 'Dados do evento.' })
  getEvent(@Param('id') id: string) {
    return this.eventsService.getEventById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Criar evento' })
  @ApiCreatedResponse({ description: 'Evento criado.' })
  @ApiValidationError()
  createEvent(@Body() body: EventInputDto) {
    return this.eventsService.createEvent(body);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar evento' })
  @ApiOkResponse({ description: 'Evento atualizado.' })
  @ApiValidationError()
  updateEvent(@Param('id') id: string, @Body() body: EventInputDto) {
    return this.eventsService.updateEvent(id, body);
  }

  @Post(':id/archive')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Arquivar evento' })
  @ApiCreatedResponse({ description: 'Evento arquivado.' })
  archiveEvent(@Param('id') id: string) {
    return this.eventsService.archiveEvent(id);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Excluir evento' })
  @ApiOkResponse({ description: 'Evento excluído.' })
  deleteEvent(@Param('id') id: string) {
    return this.eventsService.deleteEvent(id);
  }
}
