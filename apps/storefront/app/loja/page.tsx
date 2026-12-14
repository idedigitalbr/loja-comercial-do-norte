import type { Metadata } from 'next';
import { CatalogView } from '@/components/catalog/catalog-view';
import { getBrands, getCategories, getProductsPage, getSegments, getTags } from '@/lib/api';
import { findBrandOrSubbrand } from '@/lib/brands-data';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbJsonLd, collectionJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/lib/seo/json-ld';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<{
  q?: string;
  categoria?: string;
  segmento?: string;
  tag?: string;
  marca?: string;
  ordem?: string;
  ordenar?: string;
  entrega?: string;
  avaliacao?: string;
  precoMin?: string;
  precoMax?: string;
  pagina?: string;
  oferta?: string;
  promocao?: string;
  mais_vendidos?: string;
}>;

const PAGE_SIZE = 20;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const params = await searchParams;
  const isOferta = params.oferta === '1' || params.oferta === 'true' || params.promocao === '1';
  const isMaisVendidos =
    params.ordem === 'mais_vendidos' ||
    params.ordenar === 'mais-vendidos' ||
    params.mais_vendidos === '1';

  if (isOferta) {
    return buildPageMetadata({
      title: 'Ofertas do Dia',
      description: 'Confira as ofertas em embalagens, descartáveis, festas e limpeza na Comercial do Norte e monte sua lista para cotação.',
      path: '/loja?oferta=1',
    });
  }

  if (isMaisVendidos) {
    return buildPageMetadata({
      title: 'Mais Vendidos',
      description: 'Os produtos mais vendidos e procurados da Comercial do Norte: copos descartáveis, sacolas reforçadas, caixas de pizza e muito mais.',
      path: '/loja?ordem=mais_vendidos',
    });
  }

  return buildPageMetadata({
    title: 'Catálogo',
    description: 'Embalagens, descartáveis, artigos para festa, limpeza e mercearia. Monte sua lista e receba a cotação.',
    path: '/loja',
  });
}

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const {
    q,
    categoria,
    segmento,
    tag,
    marca,
    ordem: rawOrdem,
    ordenar,
    entrega,
    precoMin,
    precoMax,
    pagina,
    oferta,
    promocao,
    mais_vendidos,
  } = await searchParams;

  const ordem = rawOrdem ?? (ordenar === 'mais-vendidos' ? 'mais_vendidos' : undefined);
  const isOferta = oferta === '1' || oferta === 'true' || promocao === '1';
  const isMaisVendidos = ordem === 'mais_vendidos' || mais_vendidos === '1';

  const page = Math.max(1, Number.parseInt(pagina ?? '1', 10) || 1);
  const sort = ordem === 'nome' ? 'name_asc' : 'newest';

  const [result, categories, segments, tags, brands] = await Promise.all([
    getProductsPage({
      search: q,
      category: categoria,
      segment: segmento,
      tag,
      brand: marca,
      page,
      pageSize: PAGE_SIZE,
      sort,
      offer: isOferta,
      priceMin: precoMin,
      priceMax: precoMax,
      inStock: entrega === 'pronta_entrega',
    }),
    getCategories(),
    getSegments(),
    getTags(),
    getBrands(),
  ]);

  const selectedBrandSlugs = marca ? marca.split(',').filter(Boolean) : [];
  const selectedCategorySlugs = categoria ? categoria.split(',').filter(Boolean) : [];
  const selectedSegmentSlugs = segmento ? segmento.split(',').filter(Boolean) : [];
  const selectedTagSlugs = tag ? tag.split(',').filter(Boolean) : [];

  const activeCategory =
    selectedCategorySlugs.length === 1
      ? categories.find((c) => c.slug === selectedCategorySlugs[0]) ??
        categories.flatMap((c) => c.children ?? []).find((c) => c.slug === selectedCategorySlugs[0])
      : undefined;
  const activeSegment = selectedSegmentSlugs.length === 1 ? segments.find((s) => s.slug === selectedSegmentSlugs[0]) : undefined;
  const activeTag = selectedTagSlugs.length === 1 ? tags.find((t) => t.slug === selectedTagSlugs[0]) : undefined;
  const activeBrand =
    selectedBrandSlugs.length === 1
      ? findBrandOrSubbrand(brands, selectedBrandSlugs[0])?.brand ?? brands.find((b) => b.slug === selectedBrandSlugs[0])
      : undefined;

  const pageTitle = isOferta
    ? activeCategory
      ? `Ofertas: ${activeCategory.name}`
      : selectedCategorySlugs.length > 1
        ? `Ofertas: ${selectedCategorySlugs.length} categorias`
        : activeSegment
          ? `Ofertas: ${activeSegment.name}`
          : 'Ofertas do Dia'
    : isMaisVendidos
      ? activeCategory
        ? `Mais Vendidos: ${activeCategory.name}`
        : selectedCategorySlugs.length > 1
          ? `Mais Vendidos: ${selectedCategorySlugs.length} categorias`
          : activeSegment
            ? `Mais Vendidos: ${activeSegment.name}`
            : 'Mais Vendidos'
      : activeSegment
        ? `Segmento: ${activeSegment.name}`
        : selectedSegmentSlugs.length > 1
          ? `Segmentos: ${selectedSegmentSlugs.length} selecionados`
          : activeCategory
            ? activeCategory.name
            : selectedCategorySlugs.length > 1
              ? `Categorias: ${selectedCategorySlugs.length} selecionadas`
              : activeTag
                ? `Tag: #${activeTag.name}`
                : selectedTagSlugs.length > 1
                  ? `Tags: ${selectedTagSlugs.length} selecionadas`
                  : activeBrand
                    ? `Marca: ${activeBrand.name}`
                    : selectedBrandSlugs.length > 1
                      ? `Marcas: ${selectedBrandSlugs.length} selecionadas`
                      : 'Catálogo completo';

  const breadcrumbs = isOferta
    ? [{ label: 'Ofertas do Dia' }]
    : isMaisVendidos
      ? [{ label: 'Mais Vendidos' }]
      : undefined;

  return (
    <>
      <JsonLd
        data={collectionJsonLd({
          name: pageTitle,
          path: '/loja',
          description: 'Embalagens, descartáveis, artigos para festa, limpeza e mercearia na Comercial do Norte.',
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Início', path: '/' },
          { name: pageTitle, path: '/loja' },
        ])}
      />
      <CatalogView
        activeBrand={activeBrand}
      activeCategory={activeCategory}
      activeSegment={activeSegment}
      activeTag={activeTag}
      baseUrl="/loja"
      brands={brands}
      breadcrumbs={breadcrumbs}
      categories={categories}
      page={result.page}
      pageSize={PAGE_SIZE}
      products={result.items}
      searchParamsState={{
        q,
        categoria,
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
        promocao,
      }}
      segments={segments}
      tags={tags}
      title={pageTitle}
      total={result.total}
      totalPages={result.totalPages}
      />
    </>
  );
}
