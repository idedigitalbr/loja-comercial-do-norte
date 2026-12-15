import { Body, Controller, Get, Inject, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { IsDateString, IsObject, IsOptional, IsString, Length } from 'class-validator';
import type { Request } from 'express';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { AuthenticatedUser } from '../auth/auth.service';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiRateLimited, ApiValidationError } from '../docs/openapi.dto';
import { ReportsService } from './reports.service';

class PeriodQuery {
  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString() from!: string;
  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString() to!: string;
}

export class ExportDto {
  @ApiProperty({ type: String, minLength: 1, maxLength: 80 })
  @IsString() @Length(1, 80) type!: string;
  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  @IsOptional() @IsObject() filters?: Record<string, unknown>;
}

@ApiTags('Admin — Relatórios')
@ApiAdminProtected(Permissions.REPORTS_FINANCIAL)
@ApiRateLimited()
@UseGuards(SessionGuard, PermissionGuard, PublicRateLimitGuard)
@PublicRateLimit({ limit: 30, windowMs: 60_000 })
@RequirePermissions(Permissions.REPORTS_FINANCIAL)
@Controller('admin/reports')
export class ReportsController {
  constructor(@Inject(ReportsService) private readonly reportsService: ReportsService) {}

  @Get('sales-summary')
  @ApiOperation({ summary: 'Resumo de vendas por período' })
  @ApiOkResponse({ description: 'Resumo consolidado do período.' })
  @ApiValidationError()
  salesSummary(@Query() query: PeriodQuery) {
    return this.reportsService.salesSummary({ from: new Date(query.from), to: new Date(query.to) });
  }

  @Post('exports')
  @ApiOperation({ summary: 'Solicitar exportação de relatório' })
  @ApiCreatedResponse({ description: 'Exportação registrada.' })
  @ApiValidationError()
  createExport(@Body() body: ExportDto, @Req() request: Request & { user: AuthenticatedUser }) {
    return this.reportsService.createExport({ userId: request.user.id, type: body.type, filters: (body.filters ?? {}) as Prisma.InputJsonValue });
  }
}
