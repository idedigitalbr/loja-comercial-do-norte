import { absoluteUrl, SITE_NAME, SITE_URL, stripHtmlToMetaDescription } from './metadata';

/**
 * Construtores JSON-LD (Schema.org) com dados reais.
 * Regra inviolável: ZERO preço falso, ZERO estoque inventado, ZERO avaliação fictícia,
 * ZERO endereço/CNPJ não confirmado. Campos sem dado real são omitidos.
 */

export type BreadcrumbItemInput = { name: string; path: string };

export function breadcrumbJsonLd(items: BreadcrumbItemInput[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function organizationJsonLd(input?: {
  logoUrl?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  instagramUrl?: string | null;
}): Record<string, unknown> {
  const sameAs = [input?.instagramUrl].filter((v): v is string => Boolean(v?.trim()));
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    ...(input?.logoUrl ? { logo: absoluteUrl(input.logoUrl) } : {}),
    ...(input?.phone ? { telephone: input.phone } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: 'pt-BR',
    potentialAction: {
      '@type': 'SearchAction',
      // O catálogo lê o parâmetro `q` em /loja (ver app/loja/page.tsx).
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/loja?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export type ProductJsonLdInput = {
  name: string;
  slug: string;
  description?: string | null;
  brandName?: string | null;
  categoryName?: string | null;
  imageUrl?: string | null;
  sku?: string | null;
  /** Preço real em centavos. Só entra com pricingMode FIXED_PRICE; sob cotação, nada de offers. */
  priceCents?: number | null;
  pricingMode?: string | null;
  stockStatus?: string | null;
};

const AVAILABILITY_MAP: Record<string, string> = {
  IN_STOCK: 'https://schema.org/InStock',
  OUT_OF_STOCK: 'https://schema.org/OutOfStock',
  ON_BACKORDER: 'https://schema.org/BackOrder',
};

export function productJsonLd(input: ProductJsonLdInput): Record<string, unknown> {
  const url = absoluteUrl(`/produto/${input.slug}`);
  const hasRealPrice =
    input.pricingMode === 'FIXED_PRICE' && input.priceCents != null && input.priceCents > 0;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: input.name,
    description: stripHtmlToMetaDescription(
      input.description ?? `${input.name} na Comercial do Norte.`,
    ),
    url,
    ...(input.sku ? { sku: input.sku } : {}),
    ...(input.brandName ? { brand: { '@type': 'Brand', name: input.brandName } } : {}),
    ...(input.categoryName ? { category: input.categoryName } : {}),
    ...(input.imageUrl ? { image: absoluteUrl(input.imageUrl) } : {}),
    ...(hasRealPrice
      ? {
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'BRL',
            price: ((input.priceCents as number) / 100).toFixed(2),
            ...(input.stockStatus && AVAILABILITY_MAP[input.stockStatus]
              ? { availability: AVAILABILITY_MAP[input.stockStatus] }
              : {}),
            itemCondition: 'https://schema.org/NewCondition',
          },
        }
      : {}),
  };
}

export function collectionJsonLd(input: {
  name: string;
  path: string;
  description?: string | null;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: input.name,
    url: absoluteUrl(input.path),
    description: stripHtmlToMetaDescription(input.description ?? input.name),
    isPartOf: { '@id': `${SITE_URL}/#website` },
  };
}

export type ArticleJsonLdInput = {
  title: string;
  slug: string;
  description?: string | null;
  content?: string | null;
  authorName?: string | null;
  publishedAt?: string | null;
  imageUrl?: string | null;
  categoryName?: string | null;
};

export function articleJsonLd(input: ArticleJsonLdInput): Record<string, unknown> {
  const url = absoluteUrl(`/post/${input.slug}`);
  const published = input.publishedAt && !Number.isNaN(Date.parse(input.publishedAt))
    ? new Date(input.publishedAt).toISOString()
    : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    description: stripHtmlToMetaDescription(input.description ?? input.content ?? input.title),
    url,
    inLanguage: 'pt-BR',
    ...(published ? { datePublished: published } : {}),
    author: {
      '@type': 'Organization',
      name: input.authorName?.trim() ? input.authorName : SITE_NAME,
      url: SITE_URL,
    },
    publisher: { '@id': `${SITE_URL}/#organization` },
    ...(input.imageUrl ? { image: absoluteUrl(input.imageUrl) } : {}),
    ...(input.categoryName ? { articleSection: input.categoryName } : {}),
  };
}

export type EventJsonLdInput = {
  title: string;
  slug: string;
  description?: string | null;
  /** ISO date real (eventDate). Sem data válida, o builder retorna null (não inventa). */
  eventDate?: string | null;
  location?: string | null;
  locationAddress?: string | null;
  imageUrl?: string | null;
};

export function eventJsonLd(input: EventJsonLdInput): Record<string, unknown> | null {
  if (!input.eventDate || Number.isNaN(Date.parse(input.eventDate))) return null;
  const url = absoluteUrl(`/evento/${input.slug}`);
  const placeName = input.location?.trim();
  const address = input.locationAddress?.trim();
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: input.title,
    description: stripHtmlToMetaDescription(input.description ?? input.title),
    url,
    startDate: new Date(input.eventDate).toISOString(),
    eventStatus: 'https://schema.org/EventScheduled',
    ...(placeName || address
      ? {
          location: {
            '@type': 'Place',
            ...(placeName ? { name: placeName } : {}),
            ...(address ? { address } : {}),
          },
        }
      : {}),
    organizer: { '@id': `${SITE_URL}/#organization` },
    ...(input.imageUrl ? { image: absoluteUrl(input.imageUrl) } : {}),
  };
}

/** Serializa JSON-LD escapando `</script>` para inserção segura em <script type="application/ld+json">. */
export function jsonLdToScriptContent(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
