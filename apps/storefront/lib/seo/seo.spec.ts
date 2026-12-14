import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  absoluteUrl,
  buildNoIndexMetadata,
  buildPageMetadata,
  SITE_URL,
  stripHtmlToMetaDescription,
} from './metadata';
import {
  articleJsonLd,
  breadcrumbJsonLd,
  collectionJsonLd,
  eventJsonLd,
  organizationJsonLd,
  productJsonLd,
  websiteJsonLd,
} from './structured-data';

describe('stripHtmlToMetaDescription', () => {
  it('remove tags HTML, decodifica entidades e normaliza espaços', () => {
    const out = stripHtmlToMetaDescription('<p>Olá &amp; <strong>mundo</strong></p><p>  teste</p>');
    expect(out).toBe('Olá & mundo teste');
    expect(out).not.toContain('<');
  });

  it('respeita o limite de caracteres cortando por palavra', () => {
    const long = `<p>${'palavra '.repeat(40)}</p>`;
    const out = stripHtmlToMetaDescription(long, 160);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith('…')).toBe(true);
  });

  it('usa a descrição padrão quando a entrada está vazia', () => {
    expect(stripHtmlToMetaDescription('')).toContain('cotação');
    expect(stripHtmlToMetaDescription(null)).toContain('cotação');
  });
});

describe('metadados de página', () => {
  it('gera canonical absoluta no domínio canônico, Open Graph e Twitter', () => {
    const meta = buildPageMetadata({
      title: 'Caixa de Pizza 35cm',
      description: '<p>Caixa <b>resistente</b> para delivery.</p>',
      path: '/produto/caixa-de-pizza-35cm',
      image: '/storage/uploads/caixa.webp',
    });
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/produto/caixa-de-pizza-35cm`);
    expect(meta.description).toBe('Caixa resistente para delivery.');
    expect(meta.description).not.toContain('<');
    expect(meta.openGraph).toMatchObject({
      url: `${SITE_URL}/produto/caixa-de-pizza-35cm`,
      siteName: 'Comercial do Norte',
      locale: 'pt_BR',
    });
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image' });
    expect(String(meta.alternates?.canonical)).not.toContain('localhost');
  });

  it('não duplica o sufixo da marca no título (template do layout cuida disso)', () => {
    const meta = buildPageMetadata({
      title: 'Catálogo | Comercial do Norte',
      description: 'Catálogo completo.',
      path: '/loja',
    });
    expect(meta.title).toBe('Catálogo');
  });

  it('marca sacola/conta como noindex, follow', () => {
    const meta = buildNoIndexMetadata({
      title: 'Minhas Compras e Cotações',
      description: 'Sua sacola de cotação.',
      path: '/compras',
    });
    expect(meta.robots).toEqual({ index: false, follow: true });
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/compras`);
  });

  it('absoluteUrl mantém URLs absolutas e prefixa caminhos relativos', () => {
    expect(absoluteUrl('https://loja.exemplo.com/x.jpg')).toBe('https://loja.exemplo.com/x.jpg');
    expect(absoluteUrl('/loja')).toBe(`${SITE_URL}/loja`);
    expect(absoluteUrl('loja')).toBe(`${SITE_URL}/loja`);
  });
});

describe('JSON-LD', () => {
  it('Organization e WebSite com SearchAction funcional para /loja?q=', () => {
    const org = organizationJsonLd({ phone: '91 3222-0000' });
    expect(org['@type']).toBe('Organization');
    expect(org.url).toBe(SITE_URL);

    const site = websiteJsonLd();
    expect(site['@type']).toBe('WebSite');
    const action = site.potentialAction as { target: { urlTemplate: string } };
    expect(action.target.urlTemplate).toBe(`${SITE_URL}/loja?q={search_term_string}`);
  });

  it('Product sob cotação NÃO inventa preço, estoque nem avaliação', () => {
    const ld = productJsonLd({
      name: 'Caixa de Pizza 35cm',
      slug: 'caixa-de-pizza-35cm',
      description: '<p>Caixa <strong>oitavada</strong></p>',
      brandName: 'Pratika',
      imageUrl: '/storage/uploads/caixa.webp',
      sku: 'CX-35',
      pricingMode: 'QUOTE_ONLY',
      priceCents: null,
      stockStatus: 'IN_STOCK',
    });
    expect(ld['@type']).toBe('Product');
    expect(ld).not.toHaveProperty('offers');
    expect(ld).not.toHaveProperty('aggregateRating');
    expect(ld.description).toBe('Caixa oitavada');
    expect(ld.image).toBe(`${SITE_URL}/storage/uploads/caixa.webp`);
    expect(ld.brand).toEqual({ '@type': 'Brand', name: 'Pratika' });
  });

  it('Product com preço fixo real inclui offers com preço e disponibilidade reais', () => {
    const ld = productJsonLd({
      name: 'Copo 200ml',
      slug: 'copo-200ml',
      pricingMode: 'FIXED_PRICE',
      priceCents: 4590,
      stockStatus: 'IN_STOCK',
    });
    expect(ld.offers).toMatchObject({
      '@type': 'Offer',
      priceCurrency: 'BRL',
      price: '45.90',
      availability: 'https://schema.org/InStock',
    });
  });

  it('BreadcrumbList numera posições e usa URLs absolutas', () => {
    const ld = breadcrumbJsonLd([
      { name: 'Início', path: '/' },
      { name: 'Catálogo', path: '/loja' },
    ]);
    const items = ld.itemListElement as Array<Record<string, unknown>>;
    expect(items[0]).toMatchObject({ position: 1, item: `${SITE_URL}/` });
    expect(items[1]).toMatchObject({ position: 2, item: `${SITE_URL}/loja` });
  });

  it('CollectionPage, Article e Event usam somente dados fornecidos', () => {
    expect(collectionJsonLd({ name: 'Embalagens', path: '/categoria/embalagens' })).toMatchObject({
      '@type': 'CollectionPage',
      url: `${SITE_URL}/categoria/embalagens`,
    });

    const article = articleJsonLd({
      title: 'Caixas de pizza',
      slug: 'caixas-de-pizza',
      content: '<p>Texto rico</p>',
      authorName: 'Equipe Nort',
      publishedAt: '2026-09-01T10:00:00.000Z',
    });
    expect(article['@type']).toBe('Article');
    expect(article.description).toBe('Texto rico');
    expect(article.datePublished).toBe('2026-09-01T10:00:00.000Z');
    expect(article).not.toHaveProperty('aggregateRating');

    // Event sem data real: builder recusa inventar.
    expect(eventJsonLd({ title: 'Workshop', slug: 'workshop', eventDate: null })).toBeNull();
    expect(eventJsonLd({ title: 'Workshop', slug: 'workshop', eventDate: 'não-é-data' })).toBeNull();
    const event = eventJsonLd({
      title: 'Workshop de Confeitaria',
      slug: 'workshop-confeitaria',
      eventDate: '2026-10-03T13:00:00.000Z',
      location: 'Loja Pedreira',
    });
    expect(event).toMatchObject({ '@type': 'Event', startDate: '2026-10-03T13:00:00.000Z' });
  });
});

describe('orçamento de peso dos ativos públicos', () => {
  const assetsDir = join(process.cwd(), 'public', 'assets');

  function walk(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    });
  }

  it('mantém public/assets sob 40 MB no total e nenhuma imagem acima de 1 MB', () => {
    const files = walk(assetsDir);
    expect(files.length).toBeGreaterThan(50);
    let total = 0;
    for (const file of files) {
      const { size } = statSync(file);
      total += size;
      if (/\.(png|jpe?g|webp|avif)$/i.test(file)) {
        expect(size, file).toBeLessThanOrEqual(1 * 1024 * 1024);
      }
    }
    expect(total).toBeLessThanOrEqual(40 * 1024 * 1024);
  });
});
