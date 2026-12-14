import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogView } from '@/components/catalog/catalog-view';
import { getBrands, getCategories, getProductsPage, getSegments, getTags } from '@/lib/api';
import { buildEnrichedBrands, findBrandOrSubbrand } from '@/lib/brands-data';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbJsonLd, collectionJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/lib/seo/json-ld';

export const dynamic = 'force-dynamic';

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{
  q?: string;
  categoria?: string;
  segmento?: string;
  tag?: string;
  marca?: string;
  ordem?: string;
  entrega?: string;
  avaliacao?: string;
  precoMin?: string;
  precoMax?: string;
  pagina?: string;
  oferta?: string;
  promocao?: string;
}>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const apiBrands = await getBrands();
  const resolved = findBrandOrSubbrand(apiBrands, slug);
  const brandName = resolved?.brand.name ?? 'Marca';
  return buildPageMetadata({
    title: brandName,
    description: `Confira produtos e submarcas de ${brandName} no catálogo da Comercial do Norte e solicite sua cotação.`,
    path: `/marca/${slug}`,
  });
}

const PAGE_SIZE = 20;

export default async function BrandPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const {
    q,
    categoria,
    segmento,
    tag,
    marca,
    ordem,
    entrega,
    precoMin,
    precoMax,
    pagina,
    oferta,
    promocao,
  } = await searchParams;

  const isOferta = oferta === '1' || oferta === 'true' || promocao === '1';
  const page = Math.max(1, Number.parseInt(pagina ?? '1', 10) || 1);
  const sort = ordem === 'nome' ? 'name_asc' : 'newest';
  const effectiveBrand = marca || slug;

  const [apiBrands, categories, segments, tags, result] = await Promise.all([
    getBrands(),
    getCategories(),
    getSegments(),
    getTags(),
    getProductsPage({
      brand: effectiveBrand,
      category: categoria,
      segment: segmento,
      tag,
      search: q,
      page,
      pageSize: PAGE_SIZE,
      sort,
      offer: isOferta,
      priceMin: precoMin,
      priceMax: precoMax,
      inStock: entrega === 'pronta_entrega',
    }),
  ]);

  const enrichedBrands = buildEnrichedBrands(apiBrands);
  const resolved = findBrandOrSubbrand(apiBrands, slug);
  if (!resolved) {
    notFound();
    return null;
  }

  const { brand, parentBrand } = resolved;

  const activeCategory = categoria
    ? categories.find((c) => c.slug === categoria) ??
      categories.flatMap((c) => c.children ?? []).find((c) => c.slug === categoria)
    : undefined;
  const activeSegment = segmento ? segments.find((s) => s.slug === segmento) : undefined;
  const activeTag = tag ? tags.find((t) => t.slug === tag) : undefined;

  const items = result.items;
  const total = result.total;
  const totalPages = result.totalPages;

  const breadcrumbs = parentBrand
    ? [
        { label: 'Marcas', href: '/marcas' },
        { label: parentBrand.name, href: `/marca/${parentBrand.slug}` },
        { label: brand.name },
      ]
    : [
        { label: 'Marcas', href: '/marcas' },
        { label: brand.name },
      ];

  return (
    <>
      <JsonLd data={collectionJsonLd({ name: brand.name, path: `/marca/${slug}`, description: brand.description ?? `Produtos da marca ${brand.name} na Comercial do Norte.` })} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Início', path: '/' },
          { name: 'Marcas', path: '/marcas' },
          ...(parentBrand ? [{ name: parentBrand.name, path: `/marca/${parentBrand.slug}` }] : []),
          { name: brand.name, path: `/marca/${slug}` },
        ])}
      />
      <CatalogView
        activeBrand={brand}
      activeCategory={activeCategory}
      activeSegment={activeSegment}
      activeTag={activeTag}
      baseUrl={`/marca/${slug}`}
      brands={enrichedBrands}
      breadcrumbs={breadcrumbs}
      categories={categories}
      page={page}
      pageSize={PAGE_SIZE}
      products={items}
      searchParamsState={{
        q,
        categoria,
        segmento,
        tag,
        marca: effectiveBrand,
        ordem,
        entrega: entrega === 'pronta_entrega' ? entrega : undefined,
        avaliacao: undefined,
        precoMin,
        precoMax,
        pagina,
        oferta: isOferta ? '1' : undefined,
        promocao,
      }}
      segments={segments}
      tags={tags}
      title={parentBrand ? `${parentBrand.name} — ${brand.name}` : brand.name}
      total={total}
      totalPages={totalPages}
      />
    </>
  );
}
