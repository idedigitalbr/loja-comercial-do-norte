import type { MetadataRoute } from 'next';
import { SITE_NAME } from '@/lib/seo/metadata';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: 'Comercial do Norte',
    description:
      'Catálogo de plásticos, descartáveis, embalagens, variedades e mercearia em Belém/PA. Monte sua lista e receba a cotação.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    lang: 'pt-BR',
    background_color: '#ffffff',
    theme_color: '#004CB1',
    icons: [
      { src: '/favicon.png', sizes: 'any', type: 'image/png' },
      { src: '/favicon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
