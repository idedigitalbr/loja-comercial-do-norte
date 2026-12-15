import {
  Controller,
  Get,
  Header,
  Inject,
  NotFoundException,
  Param,
  Res,
  ServiceUnavailableException,
  UseGuards,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiProduces, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected } from './openapi.dto';
import { OpenApiRegistryService } from './openapi-registry.service';

const ALLOWED_SWAGGER_ASSETS: Record<string, string> = {
  'swagger-ui.css': 'text/css; charset=utf-8',
  'swagger-ui-bundle.js': 'application/javascript; charset=utf-8',
  'swagger-ui-standalone-preset.js': 'application/javascript; charset=utf-8',
  'favicon-32x32.png': 'image/png',
  'favicon-16x16.png': 'image/png',
};

function resolveSwaggerUiDistPath(): string {
  const swaggerRequire = createRequire(require.resolve('swagger-ui-express'));
  const swaggerDist = swaggerRequire('swagger-ui-dist') as { getAbsoluteFSPath: () => string };
  return swaggerDist.getAbsoluteFSPath();
}

@ApiTags('Admin — Documentação OpenAPI')
@ApiAdminProtected(Permissions.SETTINGS_MANAGE)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.SETTINGS_MANAGE)
@Controller('admin/docs')
export class AdminDocsController {
  private readonly swaggerDistPath: string;

  constructor(
    @Inject(OpenApiRegistryService) private readonly registry: OpenApiRegistryService,
  ) {
    this.swaggerDistPath = resolveSwaggerUiDistPath();
  }

  @Get('openapi.json')
  @Header('Cache-Control', 'no-store')
  @Header('X-Robots-Tag', 'noindex, nofollow')
  @ApiOperation({
    summary: 'Obter especificação OpenAPI 3.0 (JSON)',
    description:
      'Retorna o documento OpenAPI completo da API. Protegido por sessão administrativa e permissão `settings.manage`.',
  })
  @ApiOkResponse({ description: 'Especificação OpenAPI 3.0 em formato JSON.' })
  getOpenApiJson() {
    const document = this.registry.getDocument();
    if (!document) {
      throw new ServiceUnavailableException({
        code: 'OPENAPI_NOT_INITIALIZED',
        message: 'A especificação OpenAPI ainda não foi inicializada.',
      });
    }
    return document;
  }

  @Get('assets/swagger-ui-init.js')
  @Header('Content-Type', 'application/javascript; charset=utf-8')
  @Header('Cache-Control', 'no-store')
  @Header('X-Robots-Tag', 'noindex, nofollow')
  @ApiOperation({
    summary: 'Script de inicialização do Swagger UI (protegido)',
    description: 'Inicializa o SwaggerUIBundle apontando para `/api/v1/admin/docs/openapi.json` sem scripts inline.',
  })
  @ApiOkResponse({ description: 'Script JavaScript de inicialização do Swagger UI.' })
  getSwaggerInitScript(): string {
    return [
      'window.addEventListener("load", function () {',
      '  window.ui = SwaggerUIBundle({',
      '    url: "/api/v1/admin/docs/openapi.json",',
      '    dom_id: "#swagger-ui",',
      '    deepLinking: true,',
      '    persistAuthorization: true,',
      '    docExpansion: "none",',
      '    filter: true,',
      '    withCredentials: true,',
      '    presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],',
      '    layout: "StandaloneLayout"',
      '  });',
      '});',
    ].join('\n');
  }

  @Get('assets/:file')
  @Header('Cache-Control', 'private, max-age=3600')
  @Header('X-Robots-Tag', 'noindex, nofollow')
  @ApiParam({
    name: 'file',
    enum: Object.keys(ALLOWED_SWAGGER_ASSETS),
    description: 'Nome do arquivo estático permitido do Swagger UI.',
  })
  @ApiOperation({
    summary: 'Assets estáticos do Swagger UI (protegido)',
    description: 'Serve CSS, JS e favicons do Swagger UI mediante autenticação administrativa.',
  })
  @ApiOkResponse({ description: 'Conteúdo do asset estático.' })
  getSwaggerAsset(@Param('file') file: string, @Res() response: Response): void {
    const contentType = ALLOWED_SWAGGER_ASSETS[file];
    if (!contentType) {
      throw new NotFoundException('ASSET_NOT_FOUND');
    }
    const content = readFileSync(join(this.swaggerDistPath, file));
    response.setHeader('Content-Type', contentType);
    response.send(content);
  }

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', 'no-store')
  @Header('X-Robots-Tag', 'noindex, nofollow')
  @ApiProduces('text/html')
  @ApiOperation({
    summary: 'Interface Swagger UI (protegida)',
    description:
      'Serve a interface interativa Swagger UI apenas para administradores autenticados com permissão `settings.manage`.',
  })
  @ApiOkResponse({ description: 'Página HTML do Swagger UI.' })
  getSwaggerHtml(): string {
    const document = this.registry.getDocument();
    if (!document) {
      throw new ServiceUnavailableException({
        code: 'OPENAPI_NOT_INITIALIZED',
        message: 'A especificação OpenAPI ainda não foi inicializada.',
      });
    }
    return [
      '<!DOCTYPE html>',
      '<html lang="pt-BR">',
      '<head>',
      '  <meta charset="UTF-8" />',
      '  <meta name="robots" content="noindex, nofollow" />',
      '  <title>Comercial do Norte — OpenAPI Admin</title>',
      '  <link rel="stylesheet" type="text/css" href="/api/v1/admin/docs/assets/swagger-ui.css" />',
      '  <link rel="icon" type="image/png" href="/api/v1/admin/docs/assets/favicon-32x32.png" sizes="32x32" />',
      '  <link rel="icon" type="image/png" href="/api/v1/admin/docs/assets/favicon-16x16.png" sizes="16x16" />',
      '</head>',
      '<body>',
      '  <div id="swagger-ui"></div>',
      '  <script src="/api/v1/admin/docs/assets/swagger-ui-bundle.js"></script>',
      '  <script src="/api/v1/admin/docs/assets/swagger-ui-standalone-preset.js"></script>',
      '  <script src="/api/v1/admin/docs/assets/swagger-ui-init.js"></script>',
      '</body>',
      '</html>',
    ].join('\n');
  }
}
