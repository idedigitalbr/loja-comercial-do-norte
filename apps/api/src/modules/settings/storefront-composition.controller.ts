import { Body, Controller, Get, Inject, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBody, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedUser } from '../auth/auth.service';
import { SessionGuard } from '../auth/guards/session.guard';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import { StorefrontCompositionService } from './storefront-composition.service';

@ApiTags('Configurações Públicas do Site')
@Controller('site/composition')
export class PublicStorefrontCompositionController {
  constructor(@Inject(StorefrontCompositionService) private readonly service: StorefrontCompositionService) {}

  @Get()
  @ApiOperation({ summary: 'Obter composição ativa da Home do storefront' })
  @ApiOkResponse({ description: 'Snapshot da composição de seções da página inicial.' })
  async get() { return { data: await this.service.getComposition() }; }
}

@ApiTags('Admin — Composição da Vitrine')
@ApiAdminProtected(Permissions.SETTINGS_MANAGE)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.SETTINGS_MANAGE)
@Controller('admin/storefront')
export class StorefrontCompositionController {
  constructor(@Inject(StorefrontCompositionService) private readonly service: StorefrontCompositionService) {}

  @Post('composition')
  @ApiOperation({ summary: 'Publicar nova composição da Home' })
  @ApiBody({ schema: { type: 'object', additionalProperties: true } })
  @ApiCreatedResponse({ description: 'Composição validada via Zod e publicada com revisão.' })
  @ApiValidationError()
  async publish(@Body() body: unknown, @Req() request: { user: AuthenticatedUser }) {
    return { data: await this.service.publish(body, request.user) };
  }

  @Get('revisions')
  @ApiOperation({ summary: 'Listar revisões da composição da Home' })
  @ApiOkResponse({ description: 'Histórico de revisões.' })
  async revisions() { return { data: await this.service.getRevisions() }; }

  @Post('revisions/:id/restore')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Restaurar revisão anterior da composição da Home' })
  @ApiCreatedResponse({ description: 'Revisão restaurada e publicada.' })
  async restore(@Param('id') id: string, @Req() request: { user: AuthenticatedUser }) {
    return { data: await this.service.restore(id, request.user) };
  }
}
