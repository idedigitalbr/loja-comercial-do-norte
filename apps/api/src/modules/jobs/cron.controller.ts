import { Controller, Headers, Post, UnauthorizedException } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { ApiErrorResponseDto } from '../docs/openapi.dto';
import { JobsService } from './jobs.service';

@ApiTags('Interno — Cron')
@ApiBearerAuth('cronSecret')
@Controller('internal/cron')
export class CronController {
  constructor(private readonly jobsService: JobsService) {}

  @Post('process')
  @ApiOperation({
    summary: 'Processar lote de jobs internos',
    description: 'Endpoint interno autenticado via `Authorization: Bearer <CRON_SECRET>` com comparação em tempo constante (`timingSafeEqual`).',
  })
  @ApiCreatedResponse({ description: 'Lote processado.' })
  @ApiUnauthorizedResponse({ type: ApiErrorResponseDto, description: 'CRON_SECRET inválido (INVALID_CRON_SECRET).' })
  process(@Headers('authorization') authorization?: string) {
    const expected = `Bearer ${process.env.CRON_SECRET ?? ''}`;
    if (!authorization || authorization.length !== expected.length || !timingSafeEqual(Buffer.from(authorization), Buffer.from(expected))) {
      throw new UnauthorizedException('INVALID_CRON_SECRET');
    }
    return this.jobsService.processBatch(50, 'hostinger-cron');
  }
}
