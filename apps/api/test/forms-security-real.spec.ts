import 'reflect-metadata';
import { INestApplication, UnauthorizedException, ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApp } from '../src/main';
import { sanitizePlainText, sanitizeRichHtml } from '../src/common/security/input-sanitization';
import { AuthController } from '../src/modules/auth/auth.controller';
import { AuthService, AuthenticatedUser } from '../src/modules/auth/auth.service';
import { PermissionGuard, Permissions } from '../src/modules/auth/guards/permission.guard';
import { SessionGuard } from '../src/modules/auth/guards/session.guard';
import { AdminCatalogController } from '../src/modules/catalog/admin-catalog.controller';
import {
  CatalogController,
  PublicListProductsQueryDto,
  PublicSearchProductsQueryDto,
} from '../src/modules/catalog/catalog.controller';
import { CatalogService } from '../src/modules/catalog/catalog.service';
import { AdminEventsController } from '../src/modules/content/admin-events.controller';
import { AdminPostsController } from '../src/modules/content/admin-posts.controller';
import { EventsController, PublicEventsQueryDto } from '../src/modules/content/events.controller';
import { EventsService } from '../src/modules/content/events.service';
import { PostsController, PublicPostQueryDto } from '../src/modules/content/posts.controller';
import { PostsService } from '../src/modules/content/posts.service';
import { CrmController } from '../src/modules/crm/crm.controller';
import { CrmService } from '../src/modules/crm/crm.service';
import { CreateCrmLeadDto } from '../src/modules/crm/crm.types';
import { PrismaService } from '../src/modules/database/prisma.service';
import { QuotesController } from '../src/modules/quotes/quotes.controller';
import { QuotesService } from '../src/modules/quotes/quotes.service';

const TOKENS: Record<string, AuthenticatedUser> = {
  'token-customer': {
    id: 'user-cust-1',
    publicId: 'cust-pub-1',
    email: 'cliente@comercialdonorte.com.br',
    roles: ['CUSTOMER'],
    permissions: [],
  },
  'token-admin': {
    id: 'user-adm-1',
    publicId: 'adm-pub-1',
    email: 'admin@comercialdonorte.com.br',
    roles: ['ADMIN'],
    permissions: [
      Permissions.PRODUCTS_WRITE,
      Permissions.SETTINGS_MANAGE,
      Permissions.QUOTES_MANAGE,
    ],
  },
};

function createValidationPipe() {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
}

describe('Forms & API Security Integration (real guards and CRM contract)', () => {
  let app: INestApplication;
  const pipe = createValidationPipe();

  type LeadRecord = {
    id: string;
    publicId: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string | null;
    preferredStore: string;
    storeId: string | null;
    subject: string;
    notes: string | null;
    conversationLog: unknown;
    stage: string;
    origin: string;
    leadNotes: never[];
    quotes: never[];
    createdAt: Date;
    updatedAt: Date;
  };
  const leadsByPublicId = new Map<string, LeadRecord>();

  const mockPrisma = {
    crmLead: {
      findUnique: vi.fn(async ({ where }: { where: { publicId: string } }) => {
        return leadsByPublicId.get(where.publicId) ?? null;
      }),
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const record: LeadRecord = {
          id: `lead-${leadsByPublicId.size + 1}`,
          publicId: String(data.publicId),
          customerName: String(data.customerName),
          customerPhone: String(data.customerPhone),
          customerEmail: (data.customerEmail as string | null) ?? null,
          preferredStore: String(data.preferredStore),
          storeId: (data.storeId as string | null) ?? null,
          subject: String(data.subject),
          notes: (data.notes as string | null) ?? null,
          conversationLog: data.conversationLog ?? [],
          stage: String(data.stage ?? 'NEW'),
          origin: String(data.origin ?? 'chat-norti'),
          leadNotes: [],
          quotes: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        leadsByPublicId.set(record.publicId, record);
        return record;
      }),
      update: vi.fn(async ({ where, data }: { where: { publicId: string }; data: Record<string, unknown> }) => {
        const existing = leadsByPublicId.get(where.publicId);
        if (!existing) throw new Error('Lead not found');
        const updated: LeadRecord = {
          ...existing,
          customerName: String(data.customerName ?? existing.customerName),
          customerPhone: String(data.customerPhone ?? existing.customerPhone),
          customerEmail: (data.customerEmail as string | null) ?? existing.customerEmail,
          preferredStore: String(data.preferredStore ?? existing.preferredStore),
          storeId: (data.storeId as string | null) ?? existing.storeId,
          subject: String(data.subject ?? existing.subject),
          notes: (data.notes as string | null) ?? existing.notes,
          conversationLog: data.conversationLog ?? existing.conversationLog,
          updatedAt: new Date(),
        };
        leadsByPublicId.set(updated.publicId, updated);
        return updated;
      }),
    },
  };

  const mockAuthService = {
    validateAccessToken: vi.fn(async (token: string) => {
      const user = TOKENS[token];
      if (!user) {
        throw new UnauthorizedException('INVALID_SESSION');
      }
      return user;
    }),
    login: vi.fn().mockResolvedValue({
      accessToken: 'token-customer',
      refreshToken: 'ref-customer',
      expiresAt: new Date(Date.now() + 60_000),
      user: TOKENS['token-customer'],
    }),
    register: vi.fn().mockResolvedValue({ ok: true }),
  };

  const mockCatalogService = {
    listProducts: vi.fn().mockResolvedValue([]),
    searchProducts: vi.fn().mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 20, totalPages: 1 }),
    createProduct: vi.fn(async (input: Record<string, unknown>) => ({
      id: 'prod-1',
      ...input,
      description: typeof input.description === 'string' ? sanitizeRichHtml(input.description) : input.description,
    })),
    updateProduct: vi.fn(async (id: string, input: Record<string, unknown>) => ({ id, ...input })),
  };

  const mockPostsService = {
    listPosts: vi.fn().mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 20, totalPages: 1 }),
    createPost: vi.fn(async (input: Record<string, unknown>) => ({
      id: 'post-1',
      ...input,
      content: typeof input.content === 'string' ? sanitizeRichHtml(input.content) : '',
    })),
  };

  const mockEventsService = {
    listEvents: vi.fn().mockResolvedValue([]),
    createEvent: vi.fn(async (input: Record<string, unknown>) => ({
      id: 'ev-1',
      ...input,
      description: typeof input.description === 'string'
        ? sanitizePlainText(input.description, { multiline: true })
        : '',
    })),
  };

  const mockQuotesService = {
    create: vi.fn(async (input: Record<string, unknown>) => ({ publicId: 'Q-1', ...input })),
    getPublic: vi.fn(async (publicId: string) => ({ publicId })),
  };

  beforeAll(async () => {
    process.env.APP_ORIGIN = 'https://comercialdonorte.com.br';
    process.env.ADMIN_ORIGIN = 'https://comercialdonorte.com.br';
    process.env.COOKIE_SECRET = 'test-cookie-secret-with-at-least-32-chars';

    const moduleRef = await Test.createTestingModule({
      controllers: [
        AuthController,
        CatalogController,
        AdminCatalogController,
        PostsController,
        EventsController,
        AdminPostsController,
        AdminEventsController,
        CrmController,
        QuotesController,
      ],
      providers: [
        Reflector,
        SessionGuard,
        PermissionGuard,
        CrmService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AuthService, useValue: mockAuthService },
        { provide: CatalogService, useValue: mockCatalogService },
        { provide: PostsService, useValue: mockPostsService },
        { provide: EventsService, useValue: mockEventsService },
        { provide: QuotesService, useValue: mockQuotesService },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    leadsByPublicId.clear();
  });

  it('exige autenticação real (401) via SessionGuard em rotas protegidas sem override', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/admin/catalog/products')
      .expect(401);

    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .expect(401);

    await request(app.getHttpServer())
      .post('/api/v1/admin/posts')
      .set('Origin', 'https://comercialdonorte.com.br')
      .send({ title: 'Teste', content: '<p>Oi</p>' })
      .expect(401);
  });

  it('bloqueia CUSTOMER autenticado (403) via PermissionGuard real e libera ADMIN com permissão', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/admin/catalog/products')
      .set('Authorization', 'Bearer token-customer')
      .expect(403);

    await request(app.getHttpServer())
      .post('/api/v1/admin/posts')
      .set('Origin', 'https://comercialdonorte.com.br')
      .set('Authorization', 'Bearer token-customer')
      .send({ title: 'Post não autorizado', content: '<p>Oi</p>' })
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/v1/admin/catalog/products')
      .set('Authorization', 'Bearer token-admin')
      .expect(200);
  });

  it('exercita contrato real do CrmController + CrmService: mascaramento, sessionToken e anti-sequestro de publicId', async () => {
    const createdRes = await request(app.getHttpServer())
      .post('/api/v1/crm/leads')
      .set('Origin', 'https://comercialdonorte.com.br')
      .send({
        customerName: 'Maria Silva',
        customerPhone: '(91) 98888-7777',
        preferredStore: 'São Brás',
        subject: 'Cotação de embalagens',
      })
      .expect(201);

    expect(createdRes.body.publicId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(typeof createdRes.body.sessionToken).toBe('string');
    expect(createdRes.body.customerPhone).toBe('***********7777');

    // Sem Authorization Bearer, sessão não pode ser lida (sem vazar PII)
    const unauthSessionRes = await request(app.getHttpServer())
      .get('/api/v1/crm/leads/session')
      .query({ publicId: createdRes.body.publicId })
      .expect(200);
    expect(unauthSessionRes.body).toEqual({ found: false, lead: null });

    // Com sessionToken válido no header Authorization, retorna sessão mascarada
    const authSessionRes = await request(app.getHttpServer())
      .get('/api/v1/crm/leads/session')
      .query({ publicId: createdRes.body.publicId })
      .set('Authorization', `Bearer ${createdRes.body.sessionToken}`)
      .expect(200);
    expect(authSessionRes.body.found).toBe(true);
    expect(authSessionRes.body.lead.publicId).toBe(createdRes.body.publicId);
    expect(authSessionRes.body.lead.customerPhone).toBe('***********7777');

    // Tentativa de sequestrar publicId existente sem token válido gera novo publicId e preserva o original
    const hijackRes = await request(app.getHttpServer())
      .post('/api/v1/crm/leads')
      .set('Origin', 'https://comercialdonorte.com.br')
      .send({
        publicId: createdRes.body.publicId,
        sessionToken: 'token-forjado-invalido',
        customerName: 'Atacante',
        customerPhone: '(91) 90000-0000',
        preferredStore: 'Matriz',
        subject: 'Sequestro',
      })
      .expect(201);

    expect(hijackRes.body.publicId).not.toBe(createdRes.body.publicId);
    expect(leadsByPublicId.get(createdRes.body.publicId)?.customerName).toBe('Maria Silva');
  });

  it('previne Reflected XSS com headers Helmet/CSP e sanitiza HTML perigoso', async () => {
    const searchRes = await request(app.getHttpServer())
      .get('/api/v1/catalog/products/search')
      .query({ search: '<script>alert(1)</script>' })
      .expect(200);

    expect(searchRes.headers['content-type']).toContain('application/json');
    expect(searchRes.headers['x-content-type-options']).toBe('nosniff');
    expect(searchRes.headers['content-security-policy']).toBeTruthy();

    for (const badUrl of [
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'vbscript:msgbox(1)',
      'file:///etc/passwd',
    ]) {
      const cleaned = sanitizeRichHtml(`<p>Texto</p><a href="${badUrl}">Link</a>`);
      expect(cleaned).not.toContain(badUrl.split(':')[0] + ':');
    }
  });

  it('rejeita campos extras, e-mails inválidos e queries malformadas nos DTOs reais', async () => {
    await expect(
      pipe.transform(
        {
          customerName: 'João Silva',
          customerPhone: '(91) 98888-7777',
          customerEmail: 'invalido',
          preferredStore: 'Matriz',
          subject: 'Cotação',
        },
        { type: 'body', metatype: CreateCrmLeadDto },
      ),
    ).rejects.toThrow();

    await expect(
      pipe.transform(
        {
          customerName: 'João Silva',
          customerPhone: '(91) 98888-7777',
          preferredStore: 'Matriz',
          subject: 'Cotação',
          isAdmin: true,
        },
        { type: 'body', metatype: CreateCrmLeadDto },
      ),
    ).rejects.toThrow();

    await expect(
      pipe.transform({ page: '-1' }, { type: 'query', metatype: PublicSearchProductsQueryDto }),
    ).rejects.toThrow();
    await expect(
      pipe.transform({ limit: '999' }, { type: 'query', metatype: PublicListProductsQueryDto }),
    ).rejects.toThrow();
    await expect(
      pipe.transform({ page: '-1' }, { type: 'query', metatype: PublicPostQueryDto }),
    ).rejects.toThrow();
    await expect(
      pipe.transform({ extra: '1' }, { type: 'query', metatype: PublicEventsQueryDto }),
    ).rejects.toThrow();
  });
});
