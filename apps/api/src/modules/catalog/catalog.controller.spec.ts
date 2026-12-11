import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';

describe('CatalogController', () => {
  it('resolves CatalogService through its explicit Nest token', async () => {
    const catalogService = {
      listProducts: vi.fn().mockResolvedValue([]),
      searchProducts: vi.fn().mockResolvedValue({ items: [], total: 0 }),
      getProductBySlug: vi.fn().mockResolvedValue(null),
      listBrands: vi.fn().mockResolvedValue([]),
      listCategories: vi.fn().mockResolvedValue([]),
    };
    const module = await Test.createTestingModule({
      controllers: [CatalogController],
      providers: [{ provide: CatalogService, useValue: catalogService }],
    }).compile();

    const controller = module.get(CatalogController);
    await controller.listProducts({ search: 'haskell' });

    expect(catalogService.listProducts).toHaveBeenCalledWith({ search: 'haskell' });

    await controller.searchProducts({ search: 'copo', precoMin: '25.00', precoMax: '80', entrega: 'pronta_entrega' });
    expect(catalogService.searchProducts).toHaveBeenCalledWith({
      search: 'copo',
      brand: undefined,
      category: undefined,
      segment: undefined,
      tag: undefined,
      page: undefined,
      pageSize: undefined,
      sort: 'newest',
      onlyOffers: false,
      priceMinCents: 2500,
      priceMaxCents: 8000,
      inStock: true,
    });
  });
});
