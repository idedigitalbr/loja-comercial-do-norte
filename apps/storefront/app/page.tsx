import type { Metadata } from 'next';
import { HomeView } from '@/components/storefront/home-view';
import { getStorefrontComposition } from '@/lib/storefront/composition-storage';
import { getBrands, getCategories, getEvents, getOffers, getProductsPage, getSiteConfig, mediaUrl } from '@/lib/api';
import { interleaveDistinctProducts } from '@/lib/catalog-filters';
import { filterConfeitariaEvents } from '@/lib/events-data';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/lib/seo/json-ld';

export const metadata: Metadata = buildPageMetadata({
  title: 'Embalagens, descartáveis e mercearia',
  description:
    'Catálogo de plásticos, descartáveis, embalagens, variedades e mercearia em Belém/PA. Monte sua lista e receba a cotação.',
  path: '/',
});

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [
    _config,
    categories,
    brands,
    offers,
    pGeneral,
    pEmbalagens,
    pDescartaveis,
    pSacolas,
    pFestas,
    pPotes,
    rawEvents,
    composition,
  ] = await Promise.all([
    getSiteConfig(),
    getCategories(),
    getBrands(),
    getOffers(12),
    getProductsPage({ page: 1, pageSize: 16, sort: 'name_asc' }),
    getProductsPage({ category: 'embalagens', page: 1, pageSize: 16, sort: 'name_asc' }),
    getProductsPage({ category: 'descartaveis', page: 1, pageSize: 16, sort: 'newest' }),
    getProductsPage({ category: 'sacos-e-sacolas', page: 1, pageSize: 16, sort: 'name_asc' }),
    getProductsPage({ category: 'artigos-para-festa', page: 1, pageSize: 16, sort: 'newest' }),
    getProductsPage({ category: 'potes-marmitas-plasticas-e-tampas', page: 1, pageSize: 16, sort: 'newest' }),
    getEvents(),
    getStorefrontComposition(),
  ]);

  const events = filterConfeitariaEvents(rawEvents);

  const products = interleaveDistinctProducts(
    [
      pEmbalagens.items,
      pDescartaveis.items,
      pSacolas.items,
      pFestas.items,
      pPotes.items,
      pGeneral.items,
    ],
    80,
  );

  const contextData = {
    categories,
    brands,
    offers,
    products,
    events,
  };

  const site = _config?.site ?? null;

  return (
    <div className="flex flex-col gap-0 bg-[#EBEBEB]">
      <JsonLd
        data={organizationJsonLd({
          logoUrl: mediaUrl(site?.logoPath ?? null),
          phone: site?.phone ?? null,
          instagramUrl: site?.instagramUrl ?? null,
        })}
      />
      <JsonLd data={websiteJsonLd()} />
      {/* H1 semântico único da Home (visual da vitrine preservado) */}
      <h1 className="sr-only">
        Comercial do Norte: embalagens, descartáveis, artigos para festa e mercearia em Belém/PA
      </h1>
      <HomeView contextData={contextData} initialComposition={composition} />
    </div>
  );
}
