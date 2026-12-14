import type { Metadata } from 'next';

/** Domínio canônico público da loja (nunca localhost/Vercel em metadados). */
export const SITE_URL = 'https://comercialdonorte.com.br';
export const SITE_NAME = 'Comercial do Norte';
export const DEFAULT_TITLE = 'Comercial do Norte | Embalagens, descartáveis e mercearia';
export const DEFAULT_DESCRIPTION =
  'Catálogo de plásticos, descartáveis, embalagens, variedades e mercearia em Belém/PA. Monte sua lista e receba a cotação.';
export const DEFAULT_OG_IMAGE = '/assets/HOME Vitrine/S2-TOPO-HERO-padrao/Gemini_Generated_Image_k46c0pk46c0pk46c.jpg';

/** Monta URL absoluta a partir de um caminho do site ou de uma URL já absoluta. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/**
 * Converte HTML/texto rico em uma meta description limpa (sem tags),
 * com espaços normalizados e corte em limite de caracteres por palavra.
 */
export function stripHtmlToMetaDescription(
  input: string | null | undefined,
  maxLength = 160,
): string {
  if (!input) return DEFAULT_DESCRIPTION;
  const text = decodeHtmlEntities(input.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return DEFAULT_DESCRIPTION;
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&hellip;/gi, '…');
}

/** Remove o sufixo "| Comercial do Norte" para não duplicar com o template do layout. */
export function bareTitle(title: string): string {
  return title.replace(/\s*\|\s*Comercial do Norte\s*$/i, '').trim();
}

export type PageMetadataInput = {
  title: string;
  description: string | null | undefined;
  /** Caminho canônico, ex.: `/produto/caixa-pizza-35cm`. */
  path: string;
  image?: string | null;
  type?: 'website' | 'article' | 'video.other';
};

/** Metadados completos e consistentes: title, description limpa, canonical absoluta, OG e Twitter. */
export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const title = bareTitle(input.title);
  const description = stripHtmlToMetaDescription(input.description);
  const url = absoluteUrl(input.path);
  const image = input.image ? absoluteUrl(input.image) : absoluteUrl(DEFAULT_OG_IMAGE);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'pt_BR',
      type: input.type ?? 'website',
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [image],
    },
  };
}

/** Páginas de sacola/conta: título próprio, sem indexar, mas seguindo links. */
export function buildNoIndexMetadata(input: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title: bareTitle(input.title),
    description: stripHtmlToMetaDescription(input.description),
    alternates: { canonical: absoluteUrl(input.path) },
    robots: { index: false, follow: true },
  };
}

/** Código de verificação do Google Search Console (opcional, via variável de ambiente). */
export function getGoogleSiteVerification(): string | undefined {
  const value = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  return value ? value : undefined;
}
