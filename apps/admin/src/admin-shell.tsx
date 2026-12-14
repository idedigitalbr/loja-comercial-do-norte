import { useEffect, useState } from 'react';
import { Icon, type IconName } from '@commerce/ui';
import { ProductListPage } from './features/catalog/product-list-page';
import { ProductEditorPage } from './features/catalog/product-editor-page';
import { BrandEditorPage } from './features/catalog/brand-editor-page';
import { BrandsPage } from './features/catalog/brands-page';
import { CategoriesPage } from './features/catalog/categories-page';
import { TagsPage } from './features/catalog/tags-page';
import { SegmentsPage } from './features/catalog/segments-page';
import { InventoryPage } from './features/inventory/inventory-page';
import { OrdersListPage } from './features/orders/orders-list-page';
import { CRMPage } from './features/crm/crm-page';
import { ReportsPage } from './features/reports/reports-page';
import { CustomersPage } from './features/customers/customers-page';
import { PromotionsPage } from './features/promotions/promotions-page';
import { SettingsPage } from './features/settings/settings-page';
import { HomeBannersPage } from './features/settings/home-banners-page';
import { PostListPage } from './features/content/post-list-page';
import { PostEditorPage } from './features/content/post-editor-page';
import { PostCategoriesPage } from './features/content/post-categories-page';
import { EventListPage } from './features/content/event-list-page';
import { EventEditorPage } from './features/content/event-editor-page';
import { AdminUsersPage } from './features/users/admin-users-page';

export type AdminSection =
  | 'overview'
  | 'crm'
  | 'home-banners'
  | 'catalog'
  | 'posts'
  | 'events'
  | 'orders'
  | 'inventory'
  | 'customers'
  | 'promotions'
  | 'reports'
  | 'users'
  | 'settings';

export type CatalogSubPage = 'products' | 'categories' | 'brands' | 'tags' | 'segments';

type NavigationItem = { id: AdminSection; label: string; description: string; icon: IconName };
type DashboardProduct = { id: string };
type DashboardQuote = { id: string; publicId: string; status: string; customerName: string; itemsCount: number };
type DashboardQuotesPayload = { items?: DashboardQuote[]; total?: number; counts?: Record<string, number> };

const navigation: NavigationItem[] = [
  { id: 'overview', label: 'Visão geral', description: 'Resumo da operação', icon: 'layout-dashboard' },
  { id: 'home-banners', label: 'Editar Páginas e Banners', description: 'Editor visual da vitrine e seções', icon: 'image' },
  { id: 'catalog', label: 'Produtos', description: 'Produtos, marcas e segmentos', icon: 'shopping-bag' },
  { id: 'posts', label: 'Posts', description: 'Artigos e dicas Explica Aí Nort', icon: 'file-text' },
  { id: 'events', label: 'Eventos', description: 'Workshops e acontecimentos', icon: 'calendar' },
  { id: 'crm', label: 'CRM (Leads & Cotações)', description: 'Pipeline de leads, chat e cotações', icon: 'message-circle' },
  { id: 'orders', label: 'Pedidos', description: 'Venda e atendimento', icon: 'clipboard-list' },
  { id: 'inventory', label: 'Estoque', description: 'Saldos e ajustes', icon: 'warehouse' },
  { id: 'customers', label: 'Clientes', description: 'Base e relacionamento', icon: 'users' },
  { id: 'promotions', label: 'Promoções', description: 'Cupons e campanhas', icon: 'ticket-percent' },
  { id: 'reports', label: 'Relatórios', description: 'Indicadores comerciais', icon: 'bar-chart-3' },
  { id: 'users', label: 'Usuários Admin', description: 'Operadores e permissões', icon: 'shield' },
  { id: 'settings', label: 'Configurações', description: 'Site e integrações', icon: 'sliders-horizontal' },
];

const adminSectionRoutes: Record<AdminSection, string> = {
  overview: '/admin/',
  crm: '/admin/crm',
  'home-banners': '/admin/banners-home',
  catalog: '/admin/catalogo/produtos',
  posts: '/admin/posts',
  events: '/admin/eventos',
  orders: '/admin/orders',
  inventory: '/admin/inventory',
  customers: '/admin/customers',
  promotions: '/admin/promotions',
  reports: '/admin/reports',
  users: '/admin/usuarios',
  settings: '/admin/settings',
};

export function getAdminView(userEmail: string | null): 'login' | 'dashboard' {
  return userEmail ? 'dashboard' : 'login';
}

export function getAdminNavigation(): NavigationItem[] {
  return navigation;
}

function appendStorefrontPath(value: string): string {
  const cleanValue = value.replace(/\/+$/, '');
  return cleanValue.endsWith('/loja') ? cleanValue : `${cleanValue}/loja`;
}

export function getStorefrontUrl(origin = window.location.origin): string {
  const configuredUrl = (import.meta.env.VITE_STOREFRONT_URL as string | undefined)?.trim();
  if (configuredUrl) return appendStorefrontPath(configuredUrl);

  const storefrontOrigin = origin.includes(':5174') ? origin.replace(':5174', ':3001') : origin;
  return appendStorefrontPath(storefrontOrigin);
}

export function getStorefrontEditorUrl(origin = window.location.origin): string {
  const configuredUrl = (import.meta.env.VITE_STOREFRONT_URL as string | undefined)?.trim();
  const base = configuredUrl
    ? configuredUrl.replace(/\/+$/, '').replace(/\/loja\/?$/, '')
    : origin.includes(':5174')
      ? origin.replace(':5174', ':3001')
      : origin;
  return `${base.replace(/\/+$/, '')}/?editor=1`;
}

function OverviewPage() {
  const [products, setProducts] = useState<DashboardProduct[]>([]);
  const [quotes, setQuotes] = useState<DashboardQuote[]>([]);
  const [quotesTotal, setQuotesTotal] = useState(0);
  const [quotesOpen, setQuotesOpen] = useState(0);
  const [leadsCount, setLeadsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetch('/api/v1/admin/catalog/products', { credentials: 'include' }).then(async (response) =>
        response.ok ? ((await response.json()) as DashboardProduct[]) : []
      ),
      fetch('/api/v1/admin/quotes?page=1&pageSize=10', { credentials: 'include' }).then(async (response) =>
        response.ok ? ((await response.json()) as DashboardQuotesPayload) : { items: [], total: 0, counts: {} }
      ),
      fetch('/api/v1/admin/crm/leads', { credentials: 'include' }).then(async (response) =>
        response.ok ? ((await response.json()) as unknown[]) : []
      ),
    ])
      .then(([productList, quotesPayload, leadList]) => {
        if (!active) return;
        setProducts(Array.isArray(productList) ? productList : []);
        const qItems = Array.isArray(quotesPayload?.items) ? quotesPayload.items : [];
        setQuotes(qItems);
        setQuotesTotal(typeof quotesPayload?.total === 'number' ? quotesPayload.total : qItems.length);
        setQuotesOpen(quotesPayload?.counts?.REQUESTED ?? qItems.filter((q) => q.status === 'REQUESTED').length);
        setLeadsCount(Array.isArray(leadList) ? leadList.length : 0);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="admin-eyebrow">Operação em tempo real · Fase 1</p>
          <h2>Visão geral</h2>
        </div>
        <p>Acompanhe o catálogo ativo, as cotações da vitrine e os leads no CRM da Comercial do Norte.</p>
      </div>
      <div className="admin-kpi-grid">
        <article className="admin-kpi">
          <span>Catálogo ativo</span>
          <strong>{products.length}</strong>
          <small>Produtos disponíveis na vitrine</small>
        </article>
        <article className="admin-kpi">
          <span>Cotações recebidas</span>
          <strong>{quotesTotal}</strong>
          <small>Solicitações enviadas pelo site</small>
        </article>
        <article className="admin-kpi">
          <span>Cotações aguardando</span>
          <strong>{quotesOpen}</strong>
          <small>Aguardando atendimento comercial</small>
        </article>
        <article className="admin-kpi">
          <span>Leads no CRM</span>
          <strong>{leadsCount}</strong>
          <small>Contatos no pipeline</small>
        </article>
      </div>
      <div className="admin-dashboard-grid">
        <article className="admin-card">
          <p className="admin-eyebrow">Atalhos</p>
          <h3>Próximas ações</h3>
          <p>Gerencie catálogo, segmentos, banners da vitrine e acompanhe cotações e leads em um único fluxo.</p>
          <div className="admin-card__actions">
            <span>Catálogo institucional e vitrine modular ativos</span>
            <span>Fila de cotações integrada ao CRM comercial</span>
            <span>Banners e identidade visual gerenciáveis no painel</span>
          </div>
        </article>
        <article className="admin-card">
          <p className="admin-eyebrow">Últimas cotações</p>
          <h3>Movimentações recentes</h3>
          {loading ? (
            <p className="admin-empty">Carregando cotações…</p>
          ) : quotes.length ? (
            <ul className="admin-list">
              {quotes.slice(0, 5).map((quote) => (
                <li key={quote.id}>
                  <span>#{quote.publicId} · {quote.customerName}</span>
                  <strong>{quote.itemsCount} un.</strong>
                  <small>{quote.status}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="admin-empty">Nenhuma cotação recebida ainda.</p>
          )}
        </article>
      </div>
    </section>
  );
}

type PostRoute = { mode: 'new' | 'edit'; id?: string } | null;
type EventRoute = { mode: 'new' | 'edit'; id?: string } | null;
type PostsSubPage = 'posts' | 'categories';

function readPostRoute(pathname = window.location.pathname): PostRoute {
  if (/^\/admin\/posts\/novo\/?$/.test(pathname)) return { mode: 'new' };
  const match = pathname.match(/^\/admin\/posts\/([^/]+)\/editar\/?$/);
  return match ? { mode: 'edit', id: decodeURIComponent(match[1]) } : null;
}

function readEventRoute(pathname = window.location.pathname): EventRoute {
  if (/^\/admin\/eventos\/novo\/?$/.test(pathname)) return { mode: 'new' };
  const match = pathname.match(/^\/admin\/eventos\/([^/]+)\/editar\/?$/);
  return match ? { mode: 'edit', id: decodeURIComponent(match[1]) } : null;
}

function readPostSubPage(pathname = window.location.pathname): PostsSubPage {
  if (/^\/admin\/posts\/categorias\/?$/.test(pathname)) return 'categories';
  return 'posts';
}

type ProductRoute = { mode: 'new' | 'edit'; id?: string } | null;
type BrandRoute = { mode: 'new' | 'edit'; id?: string; parentId?: string } | null;

function readProductRoute(pathname = window.location.pathname): ProductRoute {
  const newProductMatch = pathname.match(/^\/admin\/catalogo\/produtos\/novo\/?$/);
  if (newProductMatch) return { mode: 'new' };
  const editProductMatch = pathname.match(/^\/admin\/catalogo\/produtos\/([^/]+)\/editar\/?$/);
  return editProductMatch ? { mode: 'edit', id: decodeURIComponent(editProductMatch[1]) } : null;
}

function readBrandRoute(
  pathname = typeof window !== 'undefined' ? window.location.pathname : '',
  search = typeof window !== 'undefined' ? window.location.search : ''
): BrandRoute {
  if (/^\/admin\/catalogo\/marcas\/nova\/?$/.test(pathname))
    return { mode: 'new', parentId: new URLSearchParams(search).get('parentId') ?? undefined };
  const editBrandMatch = pathname.match(/^\/admin\/catalogo\/marcas\/([^/]+)\/editar\/?$/);
  return editBrandMatch ? { mode: 'edit', id: decodeURIComponent(editBrandMatch[1]) } : null;
}

export function readCatalogSubPage(pathname = window.location.pathname): CatalogSubPage {
  if (/^\/admin\/catalogo\/categorias\/?$/.test(pathname)) return 'categories';
  if (/^\/admin\/catalogo\/marcas\/?$/.test(pathname)) return 'brands';
  if (/^\/admin\/catalogo\/tags\/?$/.test(pathname)) return 'tags';
  if (/^\/admin\/catalogo\/segmentos\/?$/.test(pathname)) return 'segments';
  return 'products';
}

function isHomeBannersRoute(pathname = window.location.pathname): boolean {
  return /^\/admin\/banners-home\/?$/.test(pathname);
}

function isPromotionsRoute(pathname = window.location.pathname): boolean {
  return /^\/admin\/promotions\/?$/.test(pathname);
}

function readCrmQuoteParam(
  pathname = typeof window !== 'undefined' ? window.location.pathname : '',
  search = typeof window !== 'undefined' ? window.location.search : '',
): string | undefined {
  const pathMatch = pathname.match(/^\/admin\/cotacoes\/([^/]+)\/?$/);
  if (pathMatch) return decodeURIComponent(pathMatch[1]);
  return new URLSearchParams(search).get('quote') ?? undefined;
}

export function getInitialAdminSection(pathname = window.location.pathname): AdminSection {
  if (isHomeBannersRoute(pathname)) return 'home-banners';
  if (isPromotionsRoute(pathname)) return 'promotions';
  if (/^\/admin\/cotacoes(\/.*)?$/.test(pathname) || /^\/admin\/crm(\/.*)?$/.test(pathname))
    return 'crm';
  if (readProductRoute(pathname) || readBrandRoute(pathname) || /^\/admin\/catalogo(\/.*)?$/.test(pathname))
    return 'catalog';
  if (readPostRoute(pathname) || /^\/admin\/posts(\/.*)?$/.test(pathname))
    return 'posts';
  if (readEventRoute(pathname) || /^\/admin\/eventos(\/.*)?$/.test(pathname))
    return 'events';
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const section = Object.entries(adminSectionRoutes).find(([, route]) => {
    const normalizedRoute = route.length > 1 ? route.replace(/\/+$/, '') : route;
    return normalizedPath === normalizedRoute;
  })?.[0] as AdminSection | undefined;
  return section ?? 'overview';
}

function SectionContent({
  section,
  crmQuotePublicId,
  onCreateProduct,
  onEditProduct,
  onCreateBrand,
  onEditBrand,
}: {
  section: AdminSection;
  crmQuotePublicId?: string;
  onCreateProduct: () => void;
  onEditProduct: (id: string) => void;
  onCreateBrand: () => void;
  onEditBrand: (id: string) => void;
}) {
  if (section === 'home-banners') return <HomeBannersPage />;
  if (section === 'catalog')
    return (
      <ProductListPage
        onCreate={onCreateProduct}
        onEdit={onEditProduct}
        onCreateBrand={onCreateBrand}
        onEditBrand={onEditBrand}
      />
    );
  if (section === 'crm') return <CRMPage initialQuotePublicId={crmQuotePublicId} />;
  if (section === 'orders') return <OrdersListPage />;
  if (section === 'inventory') return <InventoryPage />;
  if (section === 'customers') return <CustomersPage />;
  if (section === 'promotions') return <PromotionsPage />;
  if (section === 'reports') return <ReportsPage />;
  if (section === 'users') return <AdminUsersPage />;
  if (section === 'settings') return <SettingsPage />;
  return <OverviewPage />;
}

export function AdminDashboard({ userEmail, onLogout }: { userEmail: string; onLogout: () => void }) {
  const [homeBannersRoute, setHomeBannersRoute] = useState(() => isHomeBannersRoute());
  const [section, setSection] = useState<AdminSection>(() => getInitialAdminSection());
  const [crmQuotePublicId, setCrmQuotePublicId] = useState<string | undefined>(() => readCrmQuoteParam());
  const [catalogSubPage, setCatalogSubPage] = useState<CatalogSubPage>(() => readCatalogSubPage());
  const [productRoute, setProductRoute] = useState<ProductRoute>(() => readProductRoute());
  const [brandRoute, setBrandRoute] = useState<BrandRoute>(() => readBrandRoute());
  const [postRoute, setPostRoute] = useState<PostRoute>(() => readPostRoute());
  const [eventRoute, setEventRoute] = useState<EventRoute>(() => readEventRoute());
  const [postSubPage, setPostSubPage] = useState<PostsSubPage>(() => readPostSubPage());

  useEffect(() => {
    const handlePopState = () => {
      const nextHomeBannersRoute = isHomeBannersRoute();
      const nextProductRoute = readProductRoute();
      const nextBrandRoute = readBrandRoute();
      const nextCatalogSubPage = readCatalogSubPage();
      const nextPostRoute = readPostRoute();
      const nextEventRoute = readEventRoute();
      const nextPostSubPage = readPostSubPage();
      setHomeBannersRoute(nextHomeBannersRoute);
      setProductRoute(nextProductRoute);
      setBrandRoute(nextBrandRoute);
      setCatalogSubPage(nextCatalogSubPage);
      setPostRoute(nextPostRoute);
      setEventRoute(nextEventRoute);
      setPostSubPage(nextPostSubPage);
      setCrmQuotePublicId(readCrmQuoteParam());
      setSection(
        nextHomeBannersRoute
          ? 'home-banners'
          : nextProductRoute || nextBrandRoute || /^\/admin\/catalogo(\/.*)?$/.test(window.location.pathname)
            ? 'catalog'
            : nextPostRoute || /^\/admin\/posts(\/.*)?$/.test(window.location.pathname)
              ? 'posts'
              : nextEventRoute || /^\/admin\/eventos(\/.*)?$/.test(window.location.pathname)
                ? 'events'
                : getInitialAdminSection()
      );
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigate(pathname: string) {
    const target = new URL(pathname, window.location.origin);
    window.history.pushState({}, '', `${target.pathname}${target.search}`);
    const nextHomeBannersRoute = isHomeBannersRoute(target.pathname);
    const nextProductRoute = readProductRoute(target.pathname);
    const nextBrandRoute = readBrandRoute(target.pathname, target.search);
    const nextCatalogSubPage = readCatalogSubPage(target.pathname);
    const nextPostRoute = readPostRoute(target.pathname);
    const nextEventRoute = readEventRoute(target.pathname);
    const nextPostSubPage = readPostSubPage(target.pathname);
    setHomeBannersRoute(nextHomeBannersRoute);
    setProductRoute(nextProductRoute);
    setBrandRoute(nextBrandRoute);
    setCatalogSubPage(nextCatalogSubPage);
    setPostRoute(nextPostRoute);
    setEventRoute(nextEventRoute);
    setPostSubPage(nextPostSubPage);
    setCrmQuotePublicId(readCrmQuoteParam(target.pathname, target.search));
    setSection(
      nextHomeBannersRoute
        ? 'home-banners'
        : nextProductRoute || nextBrandRoute || /^\/admin\/catalogo(\/.*)?$/.test(target.pathname)
          ? 'catalog'
          : nextPostRoute || /^\/admin\/posts(\/.*)?$/.test(target.pathname)
            ? 'posts'
            : nextEventRoute || /^\/admin\/eventos(\/.*)?$/.test(target.pathname)
              ? 'events'
              : getInitialAdminSection(target.pathname)
    );
  }

  async function logout() {
    await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' });
    onLogout();
  }

  return (
    <div className="admin-app-shell">
      {/* WordPress-style Admin Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <span className="admin-eyebrow">Comercial do Norte</span>
          <strong>Gestão profissional</strong>
        </div>

        <nav className="admin-nav" aria-label="Navegação administrativa">
          {navigation.map((item) => {
            const isItemActive = section === item.id;

            return (
              <div key={item.id} className="admin-nav__group">
                <button
                  className={`admin-nav__item ${isItemActive ? 'is-active' : ''}`}
                  type="button"
                  onClick={() => {
                    navigate(adminSectionRoutes[item.id]);
                  }}
                >
                  <span className="admin-nav__label">
                    <Icon name={item.icon} size={18} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </span>
                </button>

                {/* Submenu de Posts (WordPress style) */}
                {item.id === 'posts' && isItemActive && (
                  <div className="admin-subnav" role="menu" aria-label="Submenu de Posts">
                    <button
                      className={`admin-subnav__item ${
                        postSubPage === 'posts' && !postRoute ? 'is-active' : ''
                      }`}
                      type="button"
                      onClick={() => navigate('/admin/posts')}
                    >
                      Todos
                    </button>
                    <button
                      className={`admin-subnav__item ${postRoute?.mode === 'new' ? 'is-active' : ''}`}
                      type="button"
                      onClick={() => navigate('/admin/posts/novo')}
                    >
                      Adicionar Novo
                    </button>
                    <button
                      className={`admin-subnav__item ${
                        postSubPage === 'categories' && !postRoute ? 'is-active' : ''
                      }`}
                      type="button"
                      onClick={() => navigate('/admin/posts/categorias')}
                    >
                      Categorias
                    </button>
                  </div>
                )}

                {/* Submenu de Eventos (WordPress style) */}
                {item.id === 'events' && isItemActive && (
                  <div className="admin-subnav" role="menu" aria-label="Submenu de Eventos">
                    <button
                      className={`admin-subnav__item ${!eventRoute ? 'is-active' : ''}`}
                      type="button"
                      onClick={() => navigate('/admin/eventos')}
                    >
                      Todos
                    </button>
                    <button
                      className={`admin-subnav__item ${eventRoute?.mode === 'new' ? 'is-active' : ''}`}
                      type="button"
                      onClick={() => navigate('/admin/eventos/novo')}
                    >
                      Adicionar Novo
                    </button>
                  </div>
                )}

                {/* Submenu de Produtos (Anexo 2 do WordPress) */}
                {item.id === 'catalog' && isItemActive && (
                  <div className="admin-subnav" role="menu" aria-label="Submenu de Produtos">
                    <button
                      className={`admin-subnav__item ${
                        catalogSubPage === 'products' && !productRoute && !brandRoute ? 'is-active' : ''
                      }`}
                      type="button"
                      onClick={() => navigate('/admin/catalogo/produtos')}
                    >
                      Todos
                    </button>
                    <button
                      className={`admin-subnav__item ${productRoute?.mode === 'new' ? 'is-active' : ''}`}
                      type="button"
                      onClick={() => navigate('/admin/catalogo/produtos/novo')}
                    >
                      Adicionar Novo
                    </button>
                    <button
                      className={`admin-subnav__item ${
                        catalogSubPage === 'categories' && !productRoute && !brandRoute ? 'is-active' : ''
                      }`}
                      type="button"
                      onClick={() => navigate('/admin/catalogo/categorias')}
                    >
                      Categorias
                    </button>
                    <button
                      className={`admin-subnav__item ${
                        catalogSubPage === 'brands' && !productRoute && !brandRoute ? 'is-active' : ''
                      }`}
                      type="button"
                      onClick={() => navigate('/admin/catalogo/marcas')}
                    >
                      Marcas
                    </button>
                    <button
                      className={`admin-subnav__item ${
                        catalogSubPage === 'tags' && !productRoute && !brandRoute ? 'is-active' : ''
                      }`}
                      type="button"
                      onClick={() => navigate('/admin/catalogo/tags')}
                    >
                      Tags
                    </button>
                    <button
                      className={`admin-subnav__item ${
                        catalogSubPage === 'segments' && !productRoute && !brandRoute ? 'is-active' : ''
                      }`}
                      type="button"
                      onClick={() => navigate('/admin/catalogo/segmentos')}
                    >
                      Segmentos
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <button className="admin-sidebar__logout" type="button" onClick={() => void logout()}>
          Sair da conta
        </button>
      </aside>

      {/* Main Admin Area */}
      <div className="admin-app-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar__context">Painel administrativo</span>
            <strong>Comercial do Norte</strong>
          </div>
          <div className="admin-topbar__actions">
            <a
              className="admin-topbar__storefront-link"
              href={getStorefrontUrl()}
              target="_blank"
              rel="noreferrer"
            >
              Ver loja <Icon name="arrow-up-right" size={15} strokeWidth={2} />
            </a>
            <div className="admin-user">
              <span>{userEmail}</span>
              <span className="admin-user__status">Admin</span>
            </div>
          </div>
        </header>

        {brandRoute ? (
          <BrandEditorPage
            brandId={brandRoute.mode === 'edit' ? brandRoute.id : undefined}
            initialParentId={brandRoute.parentId}
            onBack={() => navigate('/admin/catalogo/marcas')}
            onOpenBrand={(id) => navigate(`/admin/catalogo/marcas/${encodeURIComponent(id)}/editar`)}
            onCreateChild={(parentId) => navigate(`/admin/catalogo/marcas/nova?parentId=${encodeURIComponent(parentId)}`)}
          />
        ) : productRoute ? (
          <ProductEditorPage
            productId={productRoute.mode === 'edit' ? productRoute.id : undefined}
            onBack={() => navigate('/admin/catalogo/produtos')}
            onOpenProduct={(id) => navigate(`/admin/catalogo/produtos/${encodeURIComponent(id)}/editar`)}
          />
        ) : postRoute ? (
          <PostEditorPage
            postId={postRoute.mode === 'edit' ? postRoute.id : undefined}
            onBack={() => navigate('/admin/posts')}
            onSaved={() => navigate('/admin/posts')}
          />
        ) : eventRoute ? (
          <EventEditorPage
            eventId={eventRoute.mode === 'edit' ? eventRoute.id : undefined}
            onBack={() => navigate('/admin/eventos')}
            onSaved={() => navigate('/admin/eventos')}
          />
        ) : section === 'posts' ? (
          postSubPage === 'categories' ? (
            <PostCategoriesPage onBack={() => navigate('/admin/posts')} />
          ) : (
            <PostListPage
              onCreate={() => navigate('/admin/posts/novo')}
              onEdit={(id) => navigate(`/admin/posts/${encodeURIComponent(id)}/editar`)}
              onManageCategories={() => navigate('/admin/posts/categorias')}
              onNavigate={(path) => navigate(path)}
            />
          )
        ) : section === 'events' ? (
          <EventListPage
            onCreate={() => navigate('/admin/eventos/novo')}
            onEdit={(id) => navigate(`/admin/eventos/${encodeURIComponent(id)}/editar`)}
          />
        ) : homeBannersRoute ? (
          <HomeBannersPage />
        ) : section === 'catalog' ? (
          catalogSubPage === 'categories' ? (
            <CategoriesPage onNavigate={(path) => navigate(path)} />
          ) : catalogSubPage === 'brands' ? (
            <BrandsPage
              onNavigate={(path) => navigate(path)}
              onOpenBrandEditor={(id) => navigate(`/admin/catalogo/marcas/${encodeURIComponent(id)}/editar`)}
            />
          ) : catalogSubPage === 'tags' ? (
            <TagsPage onNavigate={(path) => navigate(path)} />
          ) : catalogSubPage === 'segments' ? (
            <SegmentsPage onNavigate={(path) => navigate(path)} />
          ) : (
            <ProductListPage
              onCreate={() => navigate('/admin/catalogo/produtos/novo')}
              onEdit={(id) => navigate(`/admin/catalogo/produtos/${encodeURIComponent(id)}/editar`)}
              onCreateBrand={() => navigate('/admin/catalogo/marcas/nova')}
              onEditBrand={(id) => navigate(`/admin/catalogo/marcas/${encodeURIComponent(id)}/editar`)}
              onNavigate={(path) => navigate(path)}
            />
          )
        ) : (
          <SectionContent
            section={section}
            crmQuotePublicId={crmQuotePublicId}
            onCreateProduct={() => navigate('/admin/catalogo/produtos/novo')}
            onEditProduct={(id) => navigate(`/admin/catalogo/produtos/${encodeURIComponent(id)}/editar`)}
            onCreateBrand={() => navigate('/admin/catalogo/marcas/nova')}
            onEditBrand={(id) => navigate(`/admin/catalogo/marcas/${encodeURIComponent(id)}/editar`)}
          />
        )}
      </div>
    </div>
  );
}
