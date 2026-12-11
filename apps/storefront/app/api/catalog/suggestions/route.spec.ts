import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const { getProductsPageMock, mediaUrlMock } = vi.hoisted(() => ({
  getProductsPageMock: vi.fn(),
  mediaUrlMock: vi.fn((path: string | null | undefined) => (path ? `https://api.test/storage/${path}` : null)),
}));

vi.mock('@/lib/api', () => ({ getProductsPage: getProductsPageMock, mediaUrl: mediaUrlMock }));

describe('catalog product suggestions route', () => {
  beforeEach(() => vi.clearAllMocks());

  it('skips short searches', async () => {
    const response = await GET(new Request('http://localhost/api/catalog/suggestions?q=c'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [] });
    expect(getProductsPageMock).not.toHaveBeenCalled();
  });

  it('returns compact matching products and primary images', async () => {
    getProductsPageMock.mockResolvedValue({
      items: [{
        name: 'Copo Descartável',
        slug: 'copo-descartavel',
        brand: { name: 'Techplast' },
        variants: [{ status: 'ACTIVE', sku: 'TEC-300' }],
        images: [{ isPrimary: true, path: 'products/copo.webp' }],
      }],
    });

    const response = await GET(new Request('http://localhost/api/catalog/suggestions?q=copo&marca=techplast&precoMax=80&entrega=pronta_entrega'));

    expect(getProductsPageMock).toHaveBeenCalledWith(expect.objectContaining({
      search: 'copo', page: 1, pageSize: 6, sort: 'newest', brand: 'techplast', priceMax: '80', inStock: true,
    }));
    expect(await response.json()).toEqual({ items: [{
      name: 'Copo Descartável',
      slug: 'copo-descartavel',
      brand: 'Techplast',
      sku: 'TEC-300',
      imageUrl: 'https://api.test/storage/products/copo.webp',
    }] });
  });
});
