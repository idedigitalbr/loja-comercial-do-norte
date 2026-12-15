import { Body, Controller, Get, Inject, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { QuoteStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import type { Request } from 'express';
import { AuthenticatedUser } from '../auth/auth.service';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import { SanitizeText } from '../../common/security/input-sanitization';
import { QuotesService } from './quotes.service';

class ListQuotesQueryDto {
  @ApiPropertyOptional({ enum: QuoteStatus, enumName: 'QuoteStatus' })
  @IsOptional()
  @IsEnum(QuoteStatus)
  status?: QuoteStatus;

  @ApiPropertyOptional({ type: String, maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
}

export class QuoteStatusDto {
  @ApiProperty({ enum: QuoteStatus, enumName: 'QuoteStatus' })
  @IsEnum(QuoteStatus)
  status!: QuoteStatus;

  @ApiPropertyOptional({ type: String, maxLength: 500 })
  @SanitizeText({ multiline: true, emptyToUndefined: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

@ApiTags('Admin — Cotações')
@ApiAdminProtected(Permissions.QUOTES_MANAGE)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.QUOTES_MANAGE)
@Controller('admin/quotes')
export class AdminQuotesController {
  constructor(@Inject(QuotesService) private readonly quotesService: QuotesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar cotações (admin)' })
  @ApiOkResponse({ description: 'Lista paginada de cotações.' })
  list(@Query() query: ListQuotesQueryDto) {
    return this.quotesService.listForAdmin(query);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Obter cotação por ID (admin)' })
  @ApiOkResponse({ description: 'Detalhes completos da cotação.' })
  get(@Param('id') id: string) {
    return this.quotesService.getForAdmin(id);
  }

  @Patch(':id/status')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Alterar status da cotação (sincroniza estágio do lead no CRM)' })
  @ApiOkResponse({ description: 'Status atualizado.' })
  @ApiValidationError()
  updateStatus(
    @Param('id') id: string,
    @Body() body: QuoteStatusDto,
    @Req() request: Request & { user: AuthenticatedUser },
  ) {
    return this.quotesService.transition(id, body.status, { actorId: request.user.id, reason: body.reason });
  }
}
