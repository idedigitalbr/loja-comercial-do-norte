import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo/metadata';

/** Área privada e fluxos de cotação/sacola não devem ser indexados. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/cotacao',
          '/cotacao/',
          '/compras',
          '/compras/',
          '/conta',
          '/login',
          '/admin',
          '/api/',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
