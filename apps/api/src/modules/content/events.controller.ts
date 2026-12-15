import { Controller, Get, Inject, Param, Query, UseGuards } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { RecordStatus } from '@prisma/client';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { ApiErrorResponseDto, ApiRateLimited } from '../docs/openapi.dto';
import { EventsService } from './events.service';

export class PublicEventsQueryDto {
  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @SanitizeText({ emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;
}

@ApiTags('Conteúdo Público (Blog & Eventos)')
@ApiRateLimited()
@UseGuards(PublicRateLimitGuard)
@Controller('events')
export class EventsController {
  constructor(@Inject(EventsService) private readonly eventsService: EventsService) {}

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get()
  @ApiOperation({ summary: 'Listar eventos e workshops ativos' })
  @ApiOkResponse({ description: 'Lista de eventos publicados.' })
  listEvents(@Query() query: PublicEventsQueryDto) {
    return this.eventsService.listEvents({
      search: query.search,
      status: RecordStatus.ACTIVE,
    });
  }

  @PublicRateLimit({ limit: 120, windowMs: 60_000 })
  @Get(':slug')
  @ApiParam({ name: 'slug', type: String })
  @ApiOperation({ summary: 'Obter detalhe de evento por slug' })
  @ApiOkResponse({ description: 'Detalhes do evento.' })
  @ApiNotFoundResponse({ type: ApiErrorResponseDto, description: 'Evento não encontrado.' })
  getEvent(@Param('slug') slug: string) {
    return this.eventsService.getEventBySlug(slug);
  }
}
