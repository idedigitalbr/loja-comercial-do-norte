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
# next/image em producao: o tracer do standalone nao copia o binario do sharp
# no pnpm (so o package.json, via symlinks do store virtual). Copia completa do
# sharp + binario nativo linux + @img/colour para resolucao direta pelo server.
# Versoes fixadas pelo pnpm-lock.yaml; se o lockfile mudar, o build falha aqui.
COPY --from=builder --chown=nextjs:nodejs /workspace/node_modules/.pnpm/sharp@0.35.6_@types+node@24.3.1/node_modules/sharp ./apps/storefront/node_modules/sharp
COPY --from=builder --chown=nextjs:nodejs /workspace/node_modules/.pnpm/@img+sharp-linux-x64@0.35.6/node_modules/@img/sharp-linux-x64 ./apps/storefront/node_modules/@img/sharp-linux-x64
COPY --from=builder --chown=nextjs:nodejs /workspace/node_modules/.pnpm/@img+colour@1.1.0/node_modules/@img/colour ./apps/storefront/node_modules/@img/colour
COPY --from=builder --chown=nextjs:nodejs /workspace/node_modules/.pnpm/detect-libc@2.1.2/node_modules/detect-libc ./apps/storefront/node_modules/detect-libc
COPY --from=builder --chown=nextjs:nodejs /workspace/node_modules/.pnpm/semver@7.8.6/node_modules/semver ./apps/storefront/node_modules/semver
USER nextjs
EXPOSE 3001
CMD ["node", "apps/storefront/server.js"]
