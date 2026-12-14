import 'reflect-metadata';
import { INestApplication, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { configureApp } from '../src/main';
import { AuthService, AuthenticatedUser } from '../src/modules/auth/auth.service';
import { PermissionGuard, Permissions } from '../src/modules/auth/guards/permission.guard';
import { SessionGuard } from '../src/modules/auth/guards/session.guard';
import { AdminCatalogController } from '../src/modules/catalog/admin-catalog.controller';
import { CatalogService } from '../src/modules/catalog/catalog.service';
import { AdminEventsController } from '../src/modules/content/admin-events.controller';
import { AdminPostsController } from '../src/modules/content/admin-posts.controller';
import { EventsService } from '../src/modules/content/events.service';
import { PostsService } from '../src/modules/content/posts.service';
import { AdminCrmController } from '../src/modules/crm/admin-crm.controller';
import { CrmService } from '../src/modules/crm/crm.service';
import { CustomersController } from '../src/modules/customers/customers.controller';
import { CustomersService } from '../src/modules/customers/customers.service';
import { InventoryController } from '../src/modules/inventory/inventory.controller';
import { InventoryService } from '../src/modules/inventory/inventory.service';
import { AdminPromotionsController } from '../src/modules/promotions/admin-promotions.controller';
import { PromotionsService } from '../src/modules/promotions/promotions.service';
import { AdminQuotesController } from '../src/modules/quotes/admin-quotes.controller';
import { QuotesService } from '../src/modules/quotes/quotes.service';
import { ReportsController } from '../src/modules/reports/reports.controller';
import { ReportsService } from '../src/modules/reports/reports.service';
import { PaymentSettingsService } from '../src/modules/settings/payment-settings.service';
import { SettingsController } from '../src/modules/settings/settings.controller';
import { SettingsService } from '../src/modules/settings/settings.service';
import { StorefrontCompositionController } from '../src/modules/settings/storefront-composition.controller';
import { StorefrontCompositionService } from '../src/modules/settings/storefront-composition.service';

const USERS: Record<string, AuthenticatedUser> = {
  customer: {
    id: 'u-cust',
    publicId: 'pub-cust',
    email: 'customer@comercialdonorte.com.br',
    roles: ['CUSTOMER'],
    permissions: [],
  },
  catalogOnly: {
    id: 'u-cat',
    publicId: 'pub-cat',
    email: 'catalog@comercialdonorte.com.br',
    roles: ['CATALOG_EDITOR'],
    permissions: [Permissions.PRODUCTS_WRITE],
  },
  quotesOnly: {
    id: 'u-quotes',
    publicId: 'pub-quotes',
    email: 'quotes@comercialdonorte.com.br',
    roles: ['SALES'],
    permissions: [Permissions.QUOTES_MANAGE],
  },
  superAdmin: {
    id: 'u-admin',
    publicId: 'pub-admin',
    email: 'admin@comercialdonorte.com.br',
    roles: ['ADMIN'],
    permissions: Object.values(Permissions),
  },
};

type MatrixCase = {
  name: string;
  path: string;
  requiredPermission: string;
  wrongToken: 'catalogOnly' | 'quotesOnly';
};

const MATRIX_CASES: MatrixCase[] = [
  {
    name: 'Admin Catalog Products',
    path: '/api/v1/admin/catalog/products',
    requiredPermission: Permissions.PRODUCTS_WRITE,
    wrongToken: 'quotesOnly',
  },
  {
    name: 'Admin Posts',
    path: '/api/v1/admin/posts',
    requiredPermission: Permissions.SETTINGS_MANAGE,
    wrongToken: 'catalogOnly',
  },
  {
    name: 'Admin Events',
    path: '/api/v1/admin/events',
    requiredPermission: Permissions.SETTINGS_MANAGE,
    wrongToken: 'catalogOnly',
  },
  {
    name: 'Admin CRM Leads',
    path: '/api/v1/admin/crm/leads',
    requiredPermission: Permissions.QUOTES_MANAGE,
    wrongToken: 'catalogOnly',
  },
  {
    name: 'Admin Quotes',
    path: '/api/v1/admin/quotes',
    requiredPermission: Permissions.QUOTES_MANAGE,
    wrongToken: 'catalogOnly',
  },
  {
    name: 'Admin Customers',
    path: '/api/v1/admin/customers',
    requiredPermission: Permissions.ORDERS_UPDATE,
    wrongToken: 'catalogOnly',
  },
  {
    name: 'Admin Inventory',
    path: '/api/v1/admin/inventory',
    requiredPermission: Permissions.INVENTORY_ADJUST,
    wrongToken: 'catalogOnly',
  },
  {
    name: 'Admin Promotions Coupons',
    path: '/api/v1/admin/promotions/coupons',
    requiredPermission: Permissions.PROMOTIONS_PUBLISH,
    wrongToken: 'catalogOnly',
  },
  {
    name: 'Admin Reports Sales Summary',
    path: '/api/v1/admin/reports/sales-summary',
    requiredPermission: Permissions.REPORTS_FINANCIAL,
    wrongToken: 'catalogOnly',
  },
  {
    name: 'Admin Settings Site',
    path: '/api/v1/admin/settings/site',
    requiredPermission: Permissions.SETTINGS_MANAGE,
    wrongToken: 'catalogOnly',
  },
  {
    name: 'Admin Settings Payments',
    path: '/api/v1/admin/settings/payments',
    requiredPermission: Permissions.PAYMENTS_MANAGE,
    wrongToken: 'catalogOnly',
  },
  {
    name: 'Admin Settings Email',
    path: '/api/v1/admin/settings/email',
    requiredPermission: Permissions.NOTIFICATIONS_MANAGE,
    wrongToken: 'catalogOnly',
  },
  {
    name: 'Admin Storefront Composition',
    path: '/api/v1/admin/storefront/revisions',
    requiredPermission: Permissions.SETTINGS_MANAGE,
    wrongToken: 'catalogOnly',
  },
];

describe('RBAC Matrix on /api/v1/admin/* (real SessionGuard + PermissionGuard)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.APP_ORIGIN = 'https://comercialdonorte.com.br';
    process.env.ADMIN_ORIGIN = 'https://comercialdonorte.com.br';
    process.env.COOKIE_SECRET = 'test-cookie-secret-with-at-least-32-chars';

    const mockAuthService = {
      validateAccessToken: vi.fn(async (token: string) => {
        const user = USERS[token];
        if (!user) throw new UnauthorizedException('INVALID_SESSION');
        return user;
      }),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [
        AdminCatalogController,
        AdminPostsController,
        AdminEventsController,
        AdminCrmController,
        AdminQuotesController,
        CustomersController,
        InventoryController,
        AdminPromotionsController,
        ReportsController,
        SettingsController,
        StorefrontCompositionController,
      ],
      providers: [
        Reflector,
        SessionGuard,
        PermissionGuard,
        { provide: AuthService, useValue: mockAuthService },
        { provide: CatalogService, useValue: { listProducts: vi.fn().mockResolvedValue([]) } },
        { provide: PostsService, useValue: { listPosts: vi.fn().mockResolvedValue({ items: [], total: 0 }) } },
        { provide: EventsService, useValue: { listEvents: vi.fn().mockResolvedValue([]) } },
        { provide: CrmService, useValue: { listLeads: vi.fn().mockResolvedValue({ items: [], total: 0 }) } },
        { provide: QuotesService, useValue: { listForAdmin: vi.fn().mockResolvedValue({ items: [], total: 0 }) } },
        { provide: CustomersService, useValue: { listCustomers: vi.fn().mockResolvedValue([]), list: vi.fn().mockResolvedValue({ items: [], total: 0 }) } },
        { provide: InventoryService, useValue: { listStock: vi.fn().mockResolvedValue([]), listMovements: vi.fn().mockResolvedValue([]), list: vi.fn().mockResolvedValue([]) } },
        { provide: PromotionsService, useValue: { listCoupons: vi.fn().mockResolvedValue([]) } },
        { provide: ReportsService, useValue: { getSalesSummary: vi.fn().mockResolvedValue({ total: 0 }), salesSummary: vi.fn().mockResolvedValue({ total: 0 }) } },
        {
          provide: SettingsService,
          useValue: {
            getAdminSnapshot: vi.fn().mockResolvedValue({ site: {}, banners: [], email: {}, templates: [] }),
            getSite: vi.fn().mockResolvedValue({}),
            getPaymentSettings: vi.fn().mockResolvedValue({}),
            getSmtpSettings: vi.fn().mockResolvedValue({}),
            getEmailSettings: vi.fn().mockResolvedValue({}),
          },
        },
        {
          provide: PaymentSettingsService,
          useValue: {
            getAdminSettings: vi.fn().mockResolvedValue({}),
            getSettings: vi.fn().mockResolvedValue({}),
          },
        },
        {
          provide: StorefrontCompositionService,
          useValue: { getRevisions: vi.fn().mockResolvedValue([]) },
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each(MATRIX_CASES)(
    '$name ($path): 401 anônimo, 403 CUSTOMER, 403 permissão errada ($wrongToken) e 200 autorizado ($requiredPermission)',
    async ({ path, wrongToken }) => {
      // 1. Anônimo -> 401
      await request(app.getHttpServer()).get(path).expect(401);

      // 2. CUSTOMER autenticado (sem permissões) -> 403
      await request(app.getHttpServer())
        .get(path)
        .set('Authorization', 'Bearer customer')
        .expect(403);

      // 3. Usuário com outra permissão -> 403
      await request(app.getHttpServer())
        .get(path)
        .set('Authorization', `Bearer ${wrongToken}`)
        .expect(403);

      // 4. Usuário autorizado -> 200
      await request(app.getHttpServer())
        .get(path)
        .set('Authorization', 'Bearer superAdmin')
        .expect(200);
    },
  );
});
