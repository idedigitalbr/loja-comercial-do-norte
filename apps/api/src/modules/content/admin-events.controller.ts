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
import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Length, MaxLength, Min } from 'class-validator';
import { IsSafeUrl, SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { EventsService } from './events.service';

class AdminEventsQueryDto {
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;
}

class EventInputDto {
  @SanitizeText()
  @IsString()
  @Length(2, 255)
  title!: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @Length(2, 191)
  slug?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  subtitle?: string;

  @SanitizeText({ multiline: true })
  @IsString()
  @MaxLength(20000)
  description!: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @IsSafeUrl({ allowRelative: true, allowHttp: true })
  posterUrl?: string;

  @IsOptional()
  @IsDateString()
  @MaxLength(64)
  eventDate?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  eventDateText?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  eventTime?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  location?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  locationAddress?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  instructor?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  badge?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  ctaLabel?: string;

  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @IsSafeUrl({ allowRelative: true, allowHttp: true, allowMailtoTel: true })
  ctaUrl?: string;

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
@Controller('admin/events')
export class AdminEventsController {
  constructor(@Inject(EventsService) private readonly eventsService: EventsService) {}

  @Get()
  listEvents(@Query() query: AdminEventsQueryDto) {
    return this.eventsService.listEvents({ search: query.search, status: query.status });
  }

  @Get(':id')
  getEvent(@Param('id') id: string) {
    return this.eventsService.getEventById(id);
  }

  @Post()
  createEvent(@Body() body: EventInputDto) {
    return this.eventsService.createEvent(body);
  }

  @Patch(':id')
  updateEvent(@Param('id') id: string, @Body() body: EventInputDto) {
    return this.eventsService.updateEvent(id, body);
  }

  @Post(':id/archive')
  archiveEvent(@Param('id') id: string) {
    return this.eventsService.archiveEvent(id);
  }

  @Delete(':id')
  deleteEvent(@Param('id') id: string) {
    return this.eventsService.deleteEvent(id);
  }
}
