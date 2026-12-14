import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/api', () => ({
  getProducts: vi.fn(async () => [{ slug: 'caixa-de-pizza-35cm' }]),
  getCategories: vi.fn(async () => [{ slug: 'embalagens' }]),
  getBrands: vi.fn(async () => [{ slug: 'pratika' }]),
  getSegments: vi.fn(async () => [{ slug: 'pizzaria' }]),
  getTags: vi.fn(async () => [{ slug: 'delivery' }]),
  getPosts: vi.fn(async () => ({
    items: [
      { slug: 'caixas-de-pizza', status: 'ACTIVE', publishedAt: '2026-09-01T10:00:00.000Z' },
      { slug: 'rascunho-secreto', status: 'DRAFT', publishedAt: '2026-09-02T10:00:00.000Z' },
    ],
    total: 2,
    page: 1,
    pageSize: 100,
    totalPages: 1,
  })),
  getEvents: vi.fn(async () => [
    { slug: 'workshop-confeitaria', status: 'ACTIVE', eventDate: '2026-10-03T13:00:00.000Z' },
    { slug: 'evento-rascunho', status: 'DRAFT', eventDate: '2026-10-04T13:00:00.000Z' },
  ]),
}));

import robots from './robots';
import sitemap from './sitemap';
import { SITE_URL } from '@/lib/seo/metadata';

describe('robots.ts', () => {
  it('bloqueia área privada/cotação e aponta o sitemap canônico', () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules[0] : result.rules;
    const disallow = rules?.disallow ?? [];
    for (const path of ['/cotacao', '/cotacao/', '/compras', '/compras/', '/conta', '/login', '/admin', '/api/']) {
      expect(disallow).toContain(path);
    }
    expect(result.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    expect(JSON.stringify(result)).not.toContain('localhost');
  });
});

describe('sitemap.ts', () => {
  it('usa o domínio canônico, sem /cotacao, sem localhost e sem rascunhos', async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain(`${SITE_URL}/`);
    expect(urls).toContain(`${SITE_URL}/loja`);
    expect(urls).toContain(`${SITE_URL}/produto/caixa-de-pizza-35cm`);
    expect(urls).toContain(`${SITE_URL}/categoria/embalagens`);
    expect(urls).toContain(`${SITE_URL}/marca/pratika`);
    expect(urls).toContain(`${SITE_URL}/segmento/pizzaria`);
    expect(urls).toContain(`${SITE_URL}/tag/delivery`);
    expect(urls).toContain(`${SITE_URL}/post/caixas-de-pizza`);
    expect(urls).toContain(`${SITE_URL}/evento/workshop-confeitaria`);

    // Coerência robots x sitemap e higiene de domínio/rascunho.
    expect(urls.some((url) => url.endsWith('/cotacao'))).toBe(false);
    expect(urls.some((url) => url.includes('localhost'))).toBe(false);
    expect(urls.some((url) => url.includes('rascunho'))).toBe(false);
    expect(urls.every((url) => url.startsWith(SITE_URL))).toBe(true);
  });
});
