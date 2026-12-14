FROM node:22-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
WORKDIR /workspace

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps ./apps
COPY packages ./packages
RUN pnpm install --frozen-lockfile --filter storefront...

FROM deps AS builder
COPY . .
ARG NEXT_PUBLIC_ADMIN_URL
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_DEPLOY_VERSION
ENV NODE_ENV=production
ENV API_URL=http://127.0.0.1:3000
ENV NEXT_PUBLIC_API_URL=http://127.0.0.1:3000
ENV NEXT_PUBLIC_ADMIN_URL=${NEXT_PUBLIC_ADMIN_URL}
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_DEPLOY_VERSION=${NEXT_PUBLIC_DEPLOY_VERSION}
RUN pnpm --filter storefront build
RUN node -e " \
  const fs = require('node:fs'); \
  const path = require('node:path'); \
  const out = '/tmp/sharp-runtime'; \
  fs.mkdirSync(path.join(out, '@img'), { recursive: true }); \
  const pnpmDir = '/workspace/node_modules/.pnpm'; \
  const copyDir = (src, dest) => fs.cpSync(src, dest, { recursive: true, dereference: true }); \
  const findPkg = (prefix, rel) => { \
    const hit = fs.readdirSync(pnpmDir).find((d) => d.startsWith(prefix)); \
    if (!hit) throw new Error('Missing pnpm package matching ' + prefix); \
    return path.join(pnpmDir, hit, 'node_modules', rel); \
  }; \
  copyDir(findPkg('sharp@', 'sharp'), path.join(out, 'sharp')); \
  copyDir(findPkg('@img+sharp-linux-x64@', '@img/sharp-linux-x64'), path.join(out, '@img/sharp-linux-x64')); \
  copyDir(findPkg('@img+sharp-libvips-linux-x64@', '@img/sharp-libvips-linux-x64'), path.join(out, '@img/sharp-libvips-linux-x64')); \
  copyDir(findPkg('@img+colour@', '@img/colour'), path.join(out, '@img/colour')); \
  copyDir(findPkg('detect-libc@', 'detect-libc'), path.join(out, 'detect-libc')); \
  copyDir(findPkg('semver@7.', 'semver'), path.join(out, 'semver')); \
" && NODE_PATH=/tmp/sharp-runtime node -e "const s = require('/tmp/sharp-runtime/sharp'); console.log('sharp runtime ok:', JSON.stringify(s.versions));"

FROM node:22-bookworm-slim AS runner
ENV NODE_ENV=production
ENV PORT=3001
ENV HOSTNAME=0.0.0.0
WORKDIR /app
RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs
COPY --from=builder --chown=nextjs:nodejs /workspace/apps/storefront/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /workspace/apps/storefront/.next/static ./apps/storefront/.next/static
COPY --from=builder --chown=nextjs:nodejs /workspace/apps/storefront/public ./apps/storefront/public
# next/image em producao: o tracer do standalone nao copia o binario nativo do sharp
# no pnpm (so o package.json, via symlinks do store virtual). Copiamos o bundle
# completo validado na etapa builder para resolucao direta pelo server.
COPY --from=builder --chown=nextjs:nodejs /tmp/sharp-runtime ./apps/storefront/node_modules
USER nextjs
EXPOSE 3001
CMD ["node", "apps/storefront/server.js"]
