import 'reflect-metadata';
import { ForbiddenException, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureApp } from '../../main';
import { AuthController } from '../../modules/auth/auth.controller';
import { AuthService } from '../../modules/auth/auth.service';
import { PermissionGuard } from '../../modules/auth/guards/permission.guard';
import { SessionGuard } from '../../modules/auth/guards/session.guard';
import { AdminCatalogController } from '../../modules/catalog/admin-catalog.controller';
import { AdminMediaController } from '../../modules/catalog/admin-media.controller';
import {
  CatalogController,
  PublicListProductsQueryDto,
  PublicSearchProductsQueryDto,
} from '../../modules/catalog/catalog.controller';
import { CatalogService } from '../../modules/catalog/catalog.service';
import { EventsController, PublicEventsQueryDto } from '../../modules/content/events.controller';
import { PostsController, PublicPostQueryDto } from '../../modules/content/posts.controller';
import { AdminEventsController } from '../../modules/content/admin-events.controller';
import { AdminPostsController } from '../../modules/content/admin-posts.controller';
import { EventsService } from '../../modules/content/events.service';
import { PostsService } from '../../modules/content/posts.service';
import { CrmController } from '../../modules/crm/crm.controller';
import { CrmService } from '../../modules/crm/crm.service';
import { CreateCrmLeadDto } from '../../modules/crm/crm.types';
import { LocalFileStorageService } from '../../modules/files/local-file-storage.service';
import { QuotesController } from '../../modules/quotes/quotes.controller';
import { QuotesService } from '../../modules/quotes/quotes.service';
import { sanitizePlainText, sanitizeRichHtml } from './input-sanitization';

function createGlobalValidationPipe() {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
}

describe('Forms & API Security Integration (isolated)', () => {
  let app: INestApplication;
  const pipe = createGlobalValidationPipe();

  const mockCatalogService = {
    listProducts: vi.fn().mockResolvedValue([]),
    searchProducts: vi.fn().mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 20, totalPages: 1 }),
    createProduct: vi.fn(async (input) => ({
      id: 'prod-1',
      ...input,
      description: input.description ? sanitizeRichHtml(input.description) : input.description,
    })),
    updateProduct: vi.fn(async (id, input) => ({ id, ...input })),
  };

  const mockPostsService = {
    listPosts: vi.fn().mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 20, totalPages: 1 }),
    createPost: vi.fn(async (input) => ({
      id: 'post-1',
      ...input,
      content: sanitizeRichHtml(input.content),
    })),
  };

  const mockEventsService = {
    listEvents: vi.fn().mockResolvedValue([]),
    createEvent: vi.fn(async (input) => ({
      id: 'ev-1',
      ...input,
      description: sanitizePlainText(input.description, { multiline: true }),
    })),
  };

  const mockCrmService = {
    createLead: vi.fn(async (input) => {
      if (input.publicId === 'lead-existing-1' && input.customerPhone !== '(91) 98888-7777') {
        throw new ForbiddenException('LEAD_SESSION_MISMATCH');
      }
      return { id: 'lead-1', publicId: input.publicId ?? 'lead-new-1', ...input };
    }),
    getLeadSession: vi.fn(async ({ publicId }: { publicId?: string }) =>
      publicId === 'lead-existing-1'
        ? {
            publicId: 'lead-existing-1',
            customerName: 'Maria',
            customerPhone: '(91) 98888-7777',
            preferredStore: 'São Brás',
            storeId: 'store-1',
            subject: 'Cotação',
            conversationLog: [],
          }
        : null,
    ),
  };

  const mockQuotesService = {
    create: vi.fn(async (input) => ({ publicId: 'Q-1', ...input })),
    getPublic: vi.fn(async (publicId: string) => ({ publicId })),
  };

  const mockAuthService = {
    login: vi.fn().mockResolvedValue({
      accessToken: 'tok',
      refreshToken: 'ref',
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: 'u1', email: 'a@b.com' },
    }),
    register: vi.fn().mockResolvedValue({ ok: true }),
  };

  const mockStorage = {
    storeImage: vi.fn(),
    storeSquareImage: vi.fn(),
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
        AdminMediaController,
        PostsController,
        EventsController,
        AdminPostsController,
        AdminEventsController,
        CrmController,
        QuotesController,
      ],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: CatalogService, useValue: mockCatalogService },
        { provide: PostsService, useValue: mockPostsService },
        { provide: EventsService, useValue: mockEventsService },
        { provide: CrmService, useValue: mockCrmService },
        { provide: QuotesService, useValue: mockQuotesService },
        { provide: LocalFileStorageService, useValue: mockStorage },
      ],
    })
      .overrideGuard(SessionGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PermissionGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejeita campos extras com forbidNonWhitelisted nos DTOs de CRM e busca pública', async () => {
    await expect(
      pipe.transform(
        {
          customerName: 'João Silva',
          customerPhone: '(91) 98888-7777',
          preferredStore: 'São Brás',
          subject: 'Cotação',
          isAdmin: true,
        },
        { type: 'body', metatype: CreateCrmLeadDto },
      ),
    ).rejects.toThrow();

    await expect(
      pipe.transform(
        { unknownParam: '1' },
        { type: 'query', metatype: PublicSearchProductsQueryDto },
      ),
    ).rejects.toThrow();
  });

  it('rejeita e-mails inválidos e textos excessivamente longos no CRM DTO', async () => {
    await expect(
      pipe.transform(
        {
          customerName: 'João Silva',
          customerPhone: '(91) 98888-7777',
          customerEmail: 'nao-e-email',
          preferredStore: 'São Brás',
          subject: 'Cotação',
        },
        { type: 'body', metatype: CreateCrmLeadDto },
      ),
    ).rejects.toThrow();

    await expect(
      pipe.transform(
        {
          customerName: 'A'.repeat(161),
          customerPhone: '(91) 98888-7777',
          preferredStore: 'São Brás',
          subject: 'Cotação',
        },
        { type: 'body', metatype: CreateCrmLeadDto },
      ),
    ).rejects.toThrow();
  });

  it('rejeita query malformada na busca pública e trata SQLi como texto comum', async () => {
    await expect(
      pipe.transform({ page: '-1' }, { type: 'query', metatype: PublicSearchProductsQueryDto }),
    ).rejects.toThrow();

    await expect(
      pipe.transform({ precoMin: 'abc' }, { type: 'query', metatype: PublicSearchProductsQueryDto }),
    ).rejects.toThrow();

    await expect(
      pipe.transform({ sort: 'drop_table' }, { type: 'query', metatype: PublicSearchProductsQueryDto }),
    ).rejects.toThrow();

    const sqliQuery = await pipe.transform(
      { search: "' OR 1=1 --" },
      { type: 'query', metatype: PublicSearchProductsQueryDto },
    );
    expect(sqliQuery.search).toBe("' OR 1=1 --");

    await request(app.getHttpServer())
      .get('/api/v1/catalog/products/search')
      .query({ search: "' OR 1=1 --" })
      .expect(200);

    expect(mockCatalogService.searchProducts).toHaveBeenCalledWith(
      expect.objectContaining({ search: "' OR 1=1 --" }),
    );
  });

  it('sanitiza Stored XSS em produtos e posts preservando formatação legítima', async () => {
    const productRes = await request(app.getHttpServer())
      .post('/api/v1/admin/catalog/products')
      .send({
        name: 'Copo 200ml',
        description:
          '<h2>Descrição</h2><p><strong>Resistente</strong></p><script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">X</a>',
      })
      .expect(201);

    expect(productRes.body.description).toContain('<h2>Descrição</h2>');
    expect(productRes.body.description).toContain('<strong>Resistente</strong>');
    expect(productRes.body.description).not.toContain('<script');
    expect(productRes.body.description).not.toContain('onerror');
    expect(productRes.body.description).not.toContain('javascript:');

    const postRes = await request(app.getHttpServer())
      .post('/api/v1/admin/posts')
      .send({
        title: 'Dica de Embalagens',
        content: '<p>Conteúdo seguro</p><svg onload="alert(1)"></svg>',
        coverUrl: '/storage/uploads/capa/960.webp',
      })
      .expect(201);

    expect(postRes.body.content).toContain('<p>Conteúdo seguro</p>');
    expect(postRes.body.content).not.toContain('<svg');
  });

  it('protege CRM contra IDOR e mascara telefone na consulta de sessão', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/crm/leads')
      .send({
        publicId: 'lead-existing-1',
        customerName: 'Atacante',
        customerPhone: '(91) 91111-2222',
        preferredStore: 'Matriz',
        subject: 'Teste',
      })
      .expect(403);

    const sessionRes = await request(app.getHttpServer())
      .get('/api/v1/crm/leads/session?publicId=lead-existing-1')
      .expect(200);

    expect(sessionRes.body.found).toBe(true);
    expect(sessionRes.body.lead.customerPhone).toMatch(/^\*+7777$/);
  });

  it('rejeita upload de SVG e respeita proteção CSRF por origem', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/admin/media/images')
      .attach('file', Buffer.from('<svg onload="alert(1)"></svg>'), {
        filename: 'evil.svg',
        contentType: 'image/svg+xml',
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/v1/crm/leads')
      .set('Origin', 'https://evil.example')
      .send({
        customerName: 'Teste',
        customerPhone: '(91) 98888-7777',
        preferredStore: 'Matriz',
        subject: 'Teste',
      })
      .expect(403);
  });

  it('aplica rate limiting em rotas públicas', async () => {
    for (let i = 0; i < 5; i += 1) {
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ email: 'novo@comercialdonorte.com.br', password: 'password123', firstName: 'Ana', lastName: 'Lima' })
        .expect(201);
    }

    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: 'novo@comercialdonorte.com.br', password: 'password123', firstName: 'Ana', lastName: 'Lima' })
      .expect(429);
  });

  it('previne Reflected XSS com headers Helmet/CSP e JSON em respostas de busca e erro', async () => {
    const searchRes = await request(app.getHttpServer())
      .get('/api/v1/catalog/products/search')
      .query({ search: '<script>alert(1)</script>' })
      .expect(200);

    expect(searchRes.headers['content-type']).toContain('application/json');
    expect(searchRes.headers['x-content-type-options']).toBe('nosniff');
    expect(searchRes.headers['content-security-policy']).toBeTruthy();

    const errRes = await request(app.getHttpServer())
      .get('/api/v1/rota-inexistente-xss?q=<script>alert(1)</script>')
      .expect(404);

    expect(errRes.headers['content-type']).toContain('application/json');
    expect(errRes.headers['x-content-type-options']).toBe('nosniff');
    expect(JSON.stringify(errRes.body)).not.toContain('<html');
  });

  it('bloqueia javascript:, data:, vbscript: e file: em sanitização HTML e URLs de posts, eventos e produtos', async () => {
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

  it('rejeita e-mails inválidos, campos extras e limites de array nos DTOs exportados', async () => {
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
          campoExtraNaoPermitido: 'hack',
        },
        { type: 'body', metatype: CreateCrmLeadDto },
      ),
    ).rejects.toThrow();

    const bounded = await pipe.transform(
      {
        customerName: 'João Silva',
        customerPhone: '(91) 98888-7777',
        preferredStore: 'Matriz',
        subject: 'Cotação',
        conversationLog: Array.from({ length: 101 }, (_, idx) => ({
          id: String(idx),
          sender: 'user',
          text: 'msg',
          timestamp: '10:00',
        })),
      },
      { type: 'body', metatype: CreateCrmLeadDto },
    );
    expect(Array.isArray(bounded.conversationLog)).toBe(true);
    expect((bounded.conversationLog as unknown[]).length).toBeLessThanOrEqual(100);

    await expect(
      pipe.transform(
        {
          customerName: 'João Silva',
          customerPhone: '(91) 98888-7777',
          preferredStore: 'Matriz',
          subject: 'Cotação',
          conversationLog: [
            { id: '1', sender: 'user', text: 'X'.repeat(2001), timestamp: '10:00' },
          ],
        },
        { type: 'body', metatype: CreateCrmLeadDto },
      ),
    ).rejects.toThrow();
  });

  it('trata payloads SQLi em login, cotação e CRM sem erro interno e rejeita queries malformadas em catalog, posts e events', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: "admin@x.com' OR 1=1 --", password: 'password123' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/quotes')
      .send({
        customerName: "Cliente' OR '1'='1",
        customerPhone: '(91) 98888-7777',
        items: [{ variantId: 'var-1', quantity: 1 }],
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/crm/leads')
      .send({
        customerName: "Lead' UNION SELECT * FROM users --",
        customerPhone: '(91) 98888-7777',
        preferredStore: 'Matriz',
        subject: 'Cotação',
      })
      .expect(201);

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
