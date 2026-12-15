import { Body, Controller, Get, Inject, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthenticatedUser } from '../auth/auth.service';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import { CrmService } from './crm.service';
import { AddLeadNoteDto, ListCrmLeadsQueryDto, UpdateLeadStageDto } from './crm.types';

@ApiTags('Admin — CRM (Leads & Cotações)')
@ApiAdminProtected(Permissions.QUOTES_MANAGE)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.QUOTES_MANAGE)
@Controller('admin/crm')
export class AdminCrmController {
  constructor(@Inject(CrmService) private readonly crmService: CrmService) {}

  @Get('leads')
  @ApiOperation({ summary: 'Listar leads do CRM com cotações vinculadas' })
  @ApiOkResponse({ description: 'Lista paginada de leads.' })
  listLeads(@Query() query: ListCrmLeadsQueryDto) {
    return this.crmService.listLeads(query);
  }

  @Patch('leads/:id/stage')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar estágio do lead no Kanban' })
  @ApiOkResponse({ description: 'Estágio atualizado.' })
  @ApiValidationError()
  updateStage(@Param('id') id: string, @Body() body: UpdateLeadStageDto) {
    return this.crmService.updateLeadStage(id, body.stage);
  }

  @Post('leads/:id/notes')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Adicionar anotação interna ao lead' })
  @ApiCreatedResponse({ description: 'Nota registrada.' })
  @ApiValidationError()
  addNote(
    @Param('id') id: string,
    @Body() body: AddLeadNoteDto,
    @Req() request: Request & { user: AuthenticatedUser },
  ) {
    return this.crmService.addNote(id, {
      ...body,
      authorName: body.authorName || request.user.email,
    });
  }
}
