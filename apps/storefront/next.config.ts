import type { NextConfig } from 'next';
import path from 'node:path';

const monorepoRoot = path.resolve(process.cwd(), '../..');

const apiUrl = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:3000';
const api = new URL(apiUrl);

function getDeployVersion(): string {
  if (process.env.NEXT_PUBLIC_DEPLOY_VERSION) {
    return process.env.NEXT_PUBLIC_DEPLOY_VERSION;
  }
  try {
    const now = new Date();
    const d = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(now);
    const [day, month, year] = d.split('/');

    const timeParts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    }).formatToParts(now);

    const hour = timeParts.find((p) => p.type === 'hour')?.value ?? '12';
    const minute = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
    const dayPeriod = (
      timeParts.find((p) => p.type === 'dayPeriod')?.value ?? 'pm'
    ).toLowerCase();

    return `v${day}-${month}-${year}-${hour}-${minute}${dayPeriod}`;
  } catch {
    return 'v30-10-2026-12-00pm';
  }
}

const deployVersion = getDeployVersion();

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: monorepoRoot,
  // NOTA: o tracer do standalone NÃO copia o binário do sharp no pnpm (só o
  // package.json). A cópia completa (sharp + @img/sharp-linux-x64 + @img/colour)
  // é feita no Dockerfile do storefront para o runner — ver apps/storefront/Dockerfile.
  env: {
    NEXT_PUBLIC_DEPLOY_VERSION: deployVersion,
  },
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  async rewrites() {
    return [
      { source: '/api/v1/:path*', destination: `${api.origin}/api/v1/:path*` },
      { source: '/storage/:path*', destination: `${api.origin}/storage/:path*` },
    ];
  },
  async headers() {
    return [
      {
        // /assets usa nomes fixos (sem hash): conteudo muda no mesmo caminho,
        // entao cache longo seria o navegador do visitante preso na versao antiga.
        source: '/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self' https:; frame-src 'self' https://www.google.com https://maps.google.com https://www.youtube.com; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
          },
        ],
      },
    ];
  },
  devIndicators: {
    position: 'bottom-right',
  },
  // Componentes compartilhados são publicados como TS e transpilados aqui.
  transpilePackages: ['@commerce/ui'],
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    minimumCacheTTL: 604800,
    // As imagens de produto são servidas pela API (storage/uploads): nunca há
    // hotlink externo (docs/memory-ai.md §3).
    remotePatterns: [
      {
        protocol: api.protocol === 'https:' ? 'https' : 'http',
        hostname: api.hostname,
        port: api.port || undefined,
        pathname: '/storage/**',
      },
    ],
  },
};

export default nextConfig;
