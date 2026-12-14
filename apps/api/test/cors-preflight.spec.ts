import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { configureApp } from '../src/main';
import { CatalogController } from '../src/modules/catalog/catalog.controller';
import { CatalogService } from '../src/modules/catalog/catalog.service';
import { QuotesController } from '../src/modules/quotes/quotes.controller';
import { QuotesService } from '../src/modules/quotes/quotes.service';

describe('CORS Preflight OPTIONS & Origin Enforcement (configureApp real)', () => {
  let app: INestApplication;
  const prevNodeEnv = process.env.NODE_ENV;
  const prevAppOrigin = process.env.APP_ORIGIN;
  const prevAdminOrigin = process.env.ADMIN_ORIGIN;
  const prevCookieSecret = process.env.COOKIE_SECRET;

  beforeAll(async () => {
    process.env.NODE_ENV = 'production';
    process.env.APP_ORIGIN = 'https://comercialdonorte.com.br';
    process.env.ADMIN_ORIGIN = 'https://admin.comercialdonorte.com.br';
    process.env.COOKIE_SECRET = 'test-cookie-secret-with-at-least-32-chars';

    const moduleRef = await Test.createTestingModule({
      controllers: [CatalogController, QuotesController],
      providers: [
        { provide: CatalogService, useValue: { listProducts: vi.fn().mockResolvedValue([]) } },
        { provide: QuotesService, useValue: { create: vi.fn().mockResolvedValue({ publicId: 'Q-1' }) } },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    process.env.NODE_ENV = prevNodeEnv;
    process.env.APP_ORIGIN = prevAppOrigin;
    process.env.ADMIN_ORIGIN = prevAdminOrigin;
    process.env.COOKIE_SECRET = prevCookieSecret;
    await app.close();
  });

  it('responde preflight OPTIONS válido para origem autorizada com headers CORS completos', async () => {
    const res = await request(app.getHttpServer())
      .options('/api/v1/quotes')
      .set('Origin', 'https://comercialdonorte.com.br')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type, Authorization, x-request-id')
      .expect(204);

    expect(res.headers['access-control-allow-origin']).toBe('https://comercialdonorte.com.br');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
    expect(res.headers['access-control-allow-methods']).toContain('POST');
    expect(res.headers['access-control-allow-methods']).toContain('OPTIONS');
    expect(res.headers['access-control-allow-headers']).toContain('Content-Type');
    expect(res.headers['access-control-allow-headers']).toContain('Authorization');
    expect(res.headers['access-control-allow-headers']).toContain('x-request-id');
  });

  it('aceita ADMIN_ORIGIN configurada no preflight OPTIONS', async () => {
    const res = await request(app.getHttpServer())
      .options('/api/v1/catalog/products')
      .set('Origin', 'https://admin.comercialdonorte.com.br')
      .set('Access-Control-Request-Method', 'GET')
      .expect(204);

    expect(res.headers['access-control-allow-origin']).toBe('https://admin.comercialdonorte.com.br');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('omite headers Access-Control-Allow-Origin em preflight OPTIONS de origem hostil', async () => {
    for (const hostileOrigin of [
      'https://evil.example.com',
      'https://comercialdonorte.com.br.attacker.tld',
      'http://localhost:3000', // Em NODE_ENV=production não é liberado
      'null',
    ]) {
      const res = await request(app.getHttpServer())
        .options('/api/v1/quotes')
        .set('Origin', hostileOrigin)
        .set('Access-Control-Request-Method', 'POST');

      expect([204, 404]).toContain(res.status);
      expect(res.headers['access-control-allow-origin']).toBeUndefined();
      expect(res.headers['access-control-allow-credentials']).toBeUndefined();
    }
  });

  it('bloqueia POST mutável de origem hostil com 403 CSRF_ORIGIN_BLOCKED antes do controller', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/quotes')
      .set('Origin', 'https://evil.example.com')
      .send({ customerName: 'Teste' })
      .expect(403);

    expect(res.body.code).toBe('CSRF_ORIGIN_BLOCKED');
  });
});
