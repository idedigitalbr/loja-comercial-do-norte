import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';
import { ApiErrorResponseDto } from './openapi.dto';
import { OpenApiRegistryService } from './openapi-registry.service';

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Loja Comercial do Norte — API')
    .setVersion('1.0.0')
    .setDescription(
      [
        'Documentação oficial da API REST (NestJS) da **Loja Comercial do Norte**.',
        '',
        '### Escopo e Feature Flags',
        '- **Fase 1 (ativa em produção):** Catálogo público, Busca, Marcas, Segmentos, Tags, Blog/Eventos, Cotações, CRM (Leads & Chat Norti), Conta do Usuário, Configurações do Site e Painel Administrativo.',
        '- **Módulos isolados por Feature Flag (`FEATURE_CHECKOUT`, `FEATURE_PAYMENTS`, `FEATURE_TRAININGS`):** Desabilitados por padrão (`false`); retornam `404 FEATURE_NOT_AVAILABLE`.',
        '',
        '### Autenticação e Segurança',
        '- **Sessão (`cookieAuth` / `bearerAuth`):** Cookie `HttpOnly` `je_access` (emitido em `POST /api/v1/auth/login`, `refresh` e `admin-handoff/exchange`) ou cabeçalho `Authorization: Bearer <token>`.',
        '- **CSRF / Origin:** Mutações autenticadas por cookie em produção exigem `Origin` ou `Referer` autorizado (`APP_ORIGIN` / `ADMIN_ORIGIN`).',
        '- **Permissões RBAC (`PermissionGuard`):** Endpoints `/api/v1/admin/*` exigem `SessionGuard` e permissões específicas (`products.write`, `quotes.manage`, `settings.manage`, `payments.manage`, `notifications.manage`, `reports.financial`, `inventory.adjust`, `orders.update`, `promotions.publish`).',
        '- **Proteção da Documentação:** Em produção, a interface Swagger UI e o schema OpenAPI ficam restritos a `/api/v1/admin/docs` mediante autenticação administrativa (`settings.manage`).',
        '',
        '### Validação e Padrão de Erros',
        '- `ValidationPipe` global com `whitelist: true`, `forbidNonWhitelisted: true` e `transform: true`.',
        '- Erros padronizados via `ApiExceptionFilter` no formato `{ code, message, requestId, fieldErrors?, fields? }`.',
      ].join('\n'),
    )
    .addCookieAuth(
      'je_access',
      {
        type: 'apiKey',
        in: 'cookie',
        name: 'je_access',
        description: 'Cookie HttpOnly de acesso emitido pelo fluxo de autenticação.',
      },
      'cookieAuth',
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'SessionToken',
        description: 'Token de acesso Bearer alternativo ao cookie je_access.',
      },
      'bearerAuth',
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'HMAC-SHA256',
        description: 'Token público de leitura da cotação (`quote-access:v1`) retornado na criação da cotação.',
      },
      'quoteToken',
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'HMAC-SHA256',
        description: 'Token de sessão do lead no Chat Norti retornado em `POST /api/v1/crm/leads`.',
      },
      'crmSessionToken',
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'Secret',
        description: 'Segredo interno `CRON_SECRET` para execução do worker de jobs.',
      },
      'cronSecret',
    )
    .addServer('/', 'Origem atual (prefixo global /api/v1 aplicado nos endpoints)')
    .build();

  return SwaggerModule.createDocument(app, config, {
    extraModels: [ApiErrorResponseDto],
  });
}

export function registerOpenApiDocument(app: INestApplication): OpenAPIObject {
  const document = buildOpenApiDocument(app);
  try {
    const registry = app.get(OpenApiRegistryService, { strict: false });
    registry?.setDocument(document);
  } catch {
    // Ignorado caso DocsModule não esteja registrado em testes unitários parciais.
  }
  return document;
}
