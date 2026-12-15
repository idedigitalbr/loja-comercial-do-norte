import 'reflect-metadata';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../../app.module';
import { configureApp } from '../../main';
import { AuthService, AuthenticatedUser } from '../auth/auth.service';
import { Permissions } from '../auth/guards/permission.guard';
import { PrismaService } from '../database/prisma.service';
import { registerOpenApiDocument } from './openapi';

describe('OpenAPI / Swagger documentation & admin protection', () => {
  let app: INestApplication;
  let openApiDoc: ReturnType<typeof registerOpenApiDocument>;

  const customerUser: AuthenticatedUser = {
    id: 'user-customer',
    email: 'cliente@exemplo.com.br',
    firstName: 'Cliente',
    lastName: 'Teste',
    roles: ['CUSTOMER'],
    permissions: [],
  };

  const adminUser: AuthenticatedUser = {
    id: 'user-admin',
    email: 'admin@comercialdonorte.com.br',
    firstName: 'Admin',
    lastName: 'Comercial',
    roles: ['ADMIN'],
    permissions: [Permissions.SETTINGS_MANAGE],
  };

  beforeAll(async () => {
    process.env.DATABASE_URL ??= 'postgresql://openapi:openapi@127.0.0.1:5432/openapi';
    process.env.COOKIE_SECRET ??= 'openapi-spec-cookie-secret';
    process.env.CRON_SECRET ??= 'openapi-spec-cron-secret';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: vi.fn(),
        $disconnect: vi.fn(),
        $queryRawUnsafe: vi.fn().mockResolvedValue(1),
      })
      .overrideProvider(AuthService)
      .useValue({
        validateAccessToken: vi.fn(async (token: string) => {
          if (token === 'admin-token') return adminUser;
          if (token === 'customer-token') return customerUser;
          throw new Error('INVALID_TOKEN');
        }),
      })
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    openApiDoc = registerOpenApiDocument(app);
  });

  afterAll(async () => {
    await app?.close();
  });

  it('builds a complete OpenAPI 3.0 spec covering all controllers, DTOs, security schemes and error schema', () => {
    expect(openApiDoc.openapi).toMatch(/^3\.0\./);
    const paths = Object.keys(openApiDoc.paths);
    expect(paths.length).toBeGreaterThanOrEqual(130);

    // Core Fase 1 endpoints
    expect(openApiDoc.paths['/api/v1/health']?.get).toBeDefined();
    expect(openApiDoc.paths['/api/v1/auth/login']?.post).toBeDefined();
    expect(openApiDoc.paths['/api/v1/catalog/products']?.get).toBeDefined();
    expect(openApiDoc.paths['/api/v1/catalog/products/search']?.get).toBeDefined();
    expect(openApiDoc.paths['/api/v1/quotes']?.post).toBeDefined();
    expect(openApiDoc.paths['/api/v1/crm/leads']?.post).toBeDefined();
    expect(openApiDoc.paths['/api/v1/admin/catalog/products']?.post).toBeDefined();
    expect(openApiDoc.paths['/api/v1/admin/docs/openapi.json']?.get).toBeDefined();

    // Security schemes & error DTO
    const schemes = openApiDoc.components?.securitySchemes ?? {};
    expect(Object.keys(schemes)).toEqual(
      expect.arrayContaining(['cookieAuth', 'bearerAuth', 'quoteToken', 'crmSessionToken', 'cronSecret']),
    );
    expect(openApiDoc.components?.schemas?.ApiErrorResponseDto).toBeDefined();

    // Verifica também o artefato estático docs/openapi.json gerado via tsc (com design:paramtypes completo)
    const staticSpecPath = resolve(__dirname, '../../../../../docs/openapi.json');
    const staticDoc = JSON.parse(readFileSync(staticSpecPath, 'utf8'));
    expect(Object.keys(staticDoc.paths).length).toBeGreaterThanOrEqual(130);
    expect(staticDoc.components?.schemas?.ApiErrorResponseDto).toBeDefined();
    expect(staticDoc.components?.schemas?.CreateQuoteDto).toBeDefined();
    expect(staticDoc.components?.schemas?.LoginDto).toBeDefined();
    expect(staticDoc.components?.schemas?.ProductInputDto).toBeDefined();
    expect(staticDoc.components?.schemas?.CreateCrmLeadDto).toBeDefined();
    expect(staticDoc.components?.schemas?.UpdateProfileDto).toBeDefined();
    expect(staticDoc.components?.schemas?.CreateAdminUserDto).toBeDefined();
    expect(staticDoc.paths['/api/v1/quotes']?.post?.requestBody?.content?.['application/json']?.schema?.$ref).toBe(
      '#/components/schemas/CreateQuoteDto',
    );
  });

  it('never exposes public /api/v1/docs or /api/v1/openapi.json routes', async () => {
    await request(app.getHttpServer()).get('/api/v1/docs').expect(404);
    await request(app.getHttpServer()).get('/api/v1/openapi.json').expect(404);
  });

  it('blocks anonymous and non-privileged access to /api/v1/admin/docs and openapi.json', async () => {
    await request(app.getHttpServer()).get('/api/v1/admin/docs').expect(401);
    await request(app.getHttpServer()).get('/api/v1/admin/docs/openapi.json').expect(401);

    await request(app.getHttpServer())
      .get('/api/v1/admin/docs')
      .set('Authorization', 'Bearer customer-token')
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/v1/admin/docs/openapi.json')
      .set('Authorization', 'Bearer customer-token')
      .expect(403);
  });

  it('serves Swagger UI, init script, whitelisted assets and OpenAPI JSON to authorized admins with noindex headers', async () => {
    const jsonRes = await request(app.getHttpServer())
      .get('/api/v1/admin/docs/openapi.json')
      .set('Authorization', 'Bearer admin-token')
      .expect(200);
    expect(jsonRes.headers['x-robots-tag']).toBe('noindex, nofollow');
    expect(jsonRes.headers['cache-control']).toBe('no-store');
    expect(jsonRes.body.info.title).toContain('Loja Comercial do Norte');

    const htmlRes = await request(app.getHttpServer())
      .get('/api/v1/admin/docs')
      .set('Authorization', 'Bearer admin-token')
      .expect(200);
    expect(htmlRes.headers['content-type']).toContain('text/html');
    expect(htmlRes.headers['x-robots-tag']).toBe('noindex, nofollow');
    expect(htmlRes.text).toContain('/api/v1/admin/docs/assets/swagger-ui-init.js');
    expect(htmlRes.text).not.toContain('<script>window');

    const initRes = await request(app.getHttpServer())
      .get('/api/v1/admin/docs/assets/swagger-ui-init.js')
      .set('Authorization', 'Bearer admin-token')
      .expect(200);
    expect(initRes.text).toContain('/api/v1/admin/docs/openapi.json');

    await request(app.getHttpServer())
      .get('/api/v1/admin/docs/assets/swagger-ui.css')
      .set('Authorization', 'Bearer admin-token')
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/v1/admin/docs/assets/not-allowed.js')
      .set('Authorization', 'Bearer admin-token')
      .expect(404);
  });
});
