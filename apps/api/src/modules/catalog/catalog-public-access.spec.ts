import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { CatalogService } from './catalog.service';

describe('CatalogService — acesso publico ao catalogo', () => {
  it('nao expoe produto DRAFT/arquivado por URL direta (roadmap R04)', async () => {
    const prisma = { product: { findFirst: vi.fn().mockResolvedValue(null) } };
    const service = new CatalogService(prisma as never);

    await expect(service.getProductBySlug('produto-em-rascunho')).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.product.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { slug: 'produto-em-rascunho', status: 'ACTIVE' } }),
    );
  });

  it('busca publica aplica termos com startsWith/contains insensitive', async () => {
    const prisma = {
      brand: { findUnique: vi.fn() },
      category: { findUnique: vi.fn() },
      product: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const service = new CatalogService(prisma as never);

    await service.listProducts({ search: 'Copo 300ml' });

    const where = prisma.product.findMany.mock.calls[0][0].where;
    expect(where.status).toBe('ACTIVE');
    const or = where.OR as Array<Record<string, unknown>>;
    const termFilters = (or[0] as { AND: Array<{ OR: unknown[] }> }).AND;
    expect(termFilters).toHaveLength(2);
    expect(termFilters[0].OR).toContainEqual({ name: { startsWith: 'Copo', mode: 'insensitive' } });
    expect(termFilters[0].OR).toContainEqual({ slug: { startsWith: 'copo' } });
    expect(termFilters[1].OR).toContainEqual({ name: { startsWith: '300ml', mode: 'insensitive' } });
    expect(or).toContainEqual({
      categories: {
        some: {
          category: {
            OR: [
              { name: { equals: 'Copo 300ml', mode: 'insensitive' } },
              { slug: 'copo-300ml' },
            ],
          },
        },
      },
    });
  });
});
