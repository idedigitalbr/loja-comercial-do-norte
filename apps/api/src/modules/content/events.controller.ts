import { Controller, Get, Inject, Param, Query, UseGuards } from '@nestjs/common';
import { RecordStatus } from '@prisma/client';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { EventsService } from './events.service';

export class PublicEventsQueryDto {
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;
}

@UseGuards(PublicRateLimitGuard)
@Controller('events')
export class EventsController {
  constructor(@Inject(EventsService) private readonly eventsService: EventsService) {}

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get()
  listEvents(@Query() query: PublicEventsQueryDto) {
    return this.eventsService.listEvents({
      search: query.search,
      status: RecordStatus.ACTIVE,
    });
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get(':slug')
  getEvent(@Param('slug') slug: string) {
    return this.eventsService.getEventBySlug(slug);
  }
}
