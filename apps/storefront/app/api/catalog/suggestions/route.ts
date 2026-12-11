import { NextResponse } from 'next/server';
import { getProductsPage, mediaUrl } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.trim() ?? '';
  if (query.length < 2 || query.length > 80) {
    return NextResponse.json({ items: [] });
  }

  const offer = searchParams.get('oferta');
  const result = await getProductsPage({
    search: query,
    page: 1,
    pageSize: 6,
    sort: searchParams.get('ordem') === 'nome' ? 'name_asc' : 'newest',
    category: searchParams.get('categoria') ?? undefined,
    brand: searchParams.get('marca') ?? undefined,
    segment: searchParams.get('segmento') ?? undefined,
    tag: searchParams.get('tag') ?? undefined,
    priceMin: searchParams.get('precoMin') ?? undefined,
    priceMax: searchParams.get('precoMax') ?? undefined,
    inStock: searchParams.get('entrega') === 'pronta_entrega',
    offer: offer === '1' || offer === 'true' || searchParams.get('promocao') === '1',
  });
  const items = result.items.map((product) => ({
    name: product.name,
    slug: product.slug,
    brand: product.brand?.name ?? null,
    sku: product.variants.find((variant) => variant.status === 'ACTIVE')?.sku ?? null,
    imageUrl: mediaUrl(product.images.find((image) => image.isPrimary)?.path ?? product.images[0]?.path),
  }));

  return NextResponse.json({ items });
}
