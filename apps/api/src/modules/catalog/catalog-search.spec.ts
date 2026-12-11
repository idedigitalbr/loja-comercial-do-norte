import { describe, expect, it, vi } from 'vitest';
import { CatalogService } from './catalog.service';

function buildService(total = 25) {
  const prisma = {
    brand: { findUnique: vi.fn().mockResolvedValue(null) },
    category: {
      findUnique: vi.fn().mockResolvedValue(null),
      findMany: vi.fn().mockResolvedValue([]),
    },
    product: {
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(total),
    },
    productVariant: { fields: { priceCents: Symbol('priceCents') } },
  };
  return { prisma, service: new CatalogService(prisma as never) };
}

describe('CatalogService — busca paginada do storefront (E7)', () => {
  it('pagina no servidor com skip/take e devolve total de páginas', async () => {
    const { prisma, service } = buildService(25);

    const result = await service.searchProducts({ page: 2, pageSize: 12 });

    expect(prisma.product.findMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 12, take: 12 }));
    expect(result).toMatchObject({ total: 25, page: 2, pageSize: 12, totalPages: 3 });
  });

  it('ordena por nome quando solicitado e filtra apenas produtos ACTIVE', async () => {
    const { prisma, service } = buildService();

    await service.searchProducts({ sort: 'name_asc' });

    const args = prisma.product.findMany.mock.calls[0][0];
    expect(args.orderBy).toEqual([{ name: 'asc' }, { id: 'asc' }]);
    expect(args.where.status).toBe('ACTIVE');
  });

  it('aplica busca case-insensitive e filtro por categoria', async () => {
    const { prisma, service } = buildService();
    prisma.category.findUnique.mockResolvedValue({ id: 'category-1' });

    await service.searchProducts({ search: 'Copo 300ml', category: 'descartaveis' });

    const args = prisma.product.findMany.mock.calls[0][0];
    expect(args.where.categories).toEqual({ some: { categoryId: { in: ['category-1'] } } });
    const terms = args.where.OR[0].AND;
    expect(terms.map((term: { OR: unknown[] }) => term.OR[0])).toEqual([
      { name: { startsWith: 'Copo', mode: 'insensitive' } },
      { name: { startsWith: '300ml', mode: 'insensitive' } },
    ]);
    expect(terms[0].OR).toContainEqual({
      variants: { some: { status: 'ACTIVE', sku: { contains: 'Copo', mode: 'insensitive' } } },
    });
    expect(args.where.OR[1].categories.some.category.OR).toContainEqual({ slug: 'copo-300ml' });
  });

  it('restringe duas letras ao começo das palavras do produto', async () => {
    const { prisma, service } = buildService();
    await service.searchProducts({ search: 'ca' });

    expect(prisma.product.findMany.mock.calls[0][0].where.OR).toEqual([{
      AND: [{
        OR: [
          { name: { startsWith: 'ca', mode: 'insensitive' } },
          { name: { contains: ' ca', mode: 'insensitive' } },
          { slug: { startsWith: 'ca' } },
          { slug: { contains: '-ca' } },
        ],
      }],
    }]);
  });

  it('limita pageSize e normaliza página inválida', async () => {
    const { prisma, service } = buildService();

    await service.searchProducts({ page: -3, pageSize: 999 });

    const args = prisma.product.findMany.mock.calls[0][0];
    expect(args.skip).toBe(0);
    expect(args.take).toBe(48);
  });

  it('filtra apenas produtos em oferta quando onlyOffers for true', async () => {
    const { prisma, service } = buildService();

    await service.searchProducts({ onlyOffers: true });

    const args = prisma.product.findMany.mock.calls[0][0];
    expect(args.where.variants).toEqual({
      some: {
        status: 'ACTIVE',
        priceCents: { not: null, gt: 0 },
        compareAtPriceCents: { gt: prisma.productVariant.fields.priceCents },
      },
    });
  });

  it('applies price and stock filters to the same active variant before pagination', async () => {
    const { prisma, service } = buildService(4);

    await service.searchProducts({ priceMinCents: 2500, priceMaxCents: 8000, inStock: true, page: 2, pageSize: 2 });

    const args = prisma.product.findMany.mock.calls[0][0];
    expect(args.where.variants).toEqual({
      some: {
        status: 'ACTIVE',
        priceCents: { not: null, gte: 2500, lte: 8000 },
        stockStatus: 'IN_STOCK',
      },
    });
    expect(args.skip).toBe(2);
    expect(prisma.product.count).toHaveBeenCalledWith({ where: args.where });
  });

  it('ordena por mais_vendidos usando updatedAt desc', async () => {
    const { prisma, service } = buildService();

    await service.searchProducts({ sort: 'mais_vendidos' });

    const args = prisma.product.findMany.mock.calls[0][0];
    expect(args.orderBy).toEqual([{ updatedAt: 'desc' }, { id: 'asc' }]);
  });

  it('permite múltiplos filtros simultâneos de marca e categoria (multi-select)', async () => {
    const { prisma, service } = buildService();
    prisma.brand.findUnique
      .mockResolvedValueOnce({ id: 'brand-moca', children: [] })
      .mockResolvedValueOnce({ id: 'brand-coberturas', children: [] });
    prisma.category.findUnique
      .mockResolvedValueOnce({ id: 'cat-copos' })
      .mockResolvedValueOnce({ id: 'cat-pratos' });

    await service.searchProducts({
      brand: 'nestle-moca,nestle-chocolates',
      category: 'copos,pratos',
    });

    const args = prisma.product.findMany.mock.calls[0][0];
    expect(args.where.brandId).toEqual({ in: ['brand-moca', 'brand-coberturas'] });
    expect(args.where.categories).toEqual({
      some: { categoryId: { in: ['cat-copos', 'cat-pratos'] } },
    });
  });
});
