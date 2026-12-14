import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogView } from '@/components/catalog/catalog-view';
import { getBrands, getCategories, getProductsPage, getSegments, getTags } from '@/lib/api';
import { findBrandOrSubbrand } from '@/lib/brands-data';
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
}>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((item) => item.slug === slug);
  return buildPageMetadata({
    title: category?.name ?? 'Categoria',
    description: category ? `Produtos de ${category.name} para cotação na Comercial do Norte.` : undefined,
    path: `/categoria/${slug}`,
  });
}

const PAGE_SIZE = 20;

export default async function CategoryPage({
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
  } = await searchParams;

  const isOferta = oferta === '1' || oferta === 'true';
  const page = Math.max(1, Number.parseInt(pagina ?? '1', 10) || 1);
  const sort = ordem === 'nome' ? 'name_asc' : 'newest';
  const effectiveCategory = categoria || slug;

  const [categories, segments, tags, brands, result] = await Promise.all([
    getCategories(),
    getSegments(),
    getTags(),
    getBrands(),
    getProductsPage({
      category: effectiveCategory,
      segment: segmento,
      tag,
      brand: marca,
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

  const category =
    categories.find((item) => item.slug === slug) ??
    categories.flatMap((c) => c.children ?? []).find((item) => item.slug === slug);
  if (!category) notFound();

  const activeSegment = segmento ? segments.find((s) => s.slug === segmento) : undefined;
  const activeTag = tag ? tags.find((t) => t.slug === tag) : undefined;
  const activeBrand = marca ? findBrandOrSubbrand(brands, marca)?.brand : undefined;

  const items = result.items;

  return (
    <>
      <JsonLd data={collectionJsonLd({ name: category.name, path: `/categoria/${slug}`, description: `Produtos de ${category.name} para cotação na Comercial do Norte.` })} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Início', path: '/' },
          { name: 'Catálogo', path: '/loja' },
          { name: category.name, path: `/categoria/${slug}` },
        ])}
      />
      <CatalogView
        activeBrand={activeBrand}
        activeCategory={category}
      activeSegment={activeSegment}
      activeTag={activeTag}
      baseUrl={`/categoria/${slug}`}
      brands={brands}
      breadcrumbs={[{ label: category.name }]}
      categories={categories}
      page={result.page}
      pageSize={PAGE_SIZE}
      products={items}
      searchParamsState={{
        q,
        categoria: effectiveCategory,
        segmento,
        tag,
        marca,
        ordem,
        entrega: entrega === 'pronta_entrega' ? entrega : undefined,
        avaliacao: undefined,
        precoMin,
        precoMax,
        pagina,
        oferta: isOferta ? '1' : undefined,
      }}
      segments={segments}
      tags={tags}
      title={category.name}
      total={result.total}
      totalPages={result.totalPages}
      />
    </>
  );
}
