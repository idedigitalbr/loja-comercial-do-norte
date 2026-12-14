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
  const tags = await getTags();
  const tag = tags.find((item) => item.slug === slug);
  return buildPageMetadata({
    title: `Tag: #${tag?.name ?? slug}`,
    description: `Produtos com a etiqueta #${tag?.name ?? slug} no Comercial do Norte.`,
    path: `/tag/${slug}`,
  });
}

const PAGE_SIZE = 20;

export default async function TagPage({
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

  const [tags, categories, segments, brands, result] = await Promise.all([
    getTags(),
    getCategories(),
    getSegments(),
    getBrands(),
    getProductsPage({
      tag: slug,
      category: categoria,
      segment: segmento,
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

  const tag = tags.find((item) => item.slug === slug);
  if (!tag) notFound();

  const activeCategory = categoria
    ? categories.find((c) => c.slug === categoria) ??
      categories.flatMap((c) => c.children ?? []).find((c) => c.slug === categoria)
    : undefined;
  const activeSegment = segmento ? segments.find((s) => s.slug === segmento) : undefined;
  const activeBrand = marca ? findBrandOrSubbrand(brands, marca)?.brand : undefined;

  const items = result.items;

  return (
    <>
      <JsonLd data={collectionJsonLd({ name: `Tag: #${tag.name}`, path: `/tag/${slug}`, description: `Produtos com a etiqueta #${tag.name} no Comercial do Norte.` })} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Início', path: '/' },
          { name: 'Catálogo', path: '/loja' },
          { name: `#${tag.name}`, path: `/tag/${slug}` },
        ])}
      />
      <CatalogView
        activeBrand={activeBrand}
        activeCategory={activeCategory}
        activeSegment={activeSegment}
        activeTag={tag}
      baseUrl={`/tag/${slug}`}
      brands={brands}
      breadcrumbs={[
        { label: 'Tags' },
        { label: `#${tag.name}` },
      ]}
      categories={categories}
      page={result.page}
      pageSize={PAGE_SIZE}
      products={items}
      searchParamsState={{
        q,
        categoria,
        segmento,
        tag: slug,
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
      title={`Tag: #${tag.name}`}
      total={result.total}
      totalPages={result.totalPages}
      />
    </>
  );
}
