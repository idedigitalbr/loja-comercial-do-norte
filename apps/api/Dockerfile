FROM node:22-bookworm-slim AS build

WORKDIR /workspace
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/admin/package.json apps/admin/package.json
COPY apps/storefront/package.json apps/storefront/package.json
COPY packages ./packages
RUN pnpm install --frozen-lockfile --filter api...

COPY prisma ./prisma
COPY apps/api ./apps/api
RUN pnpm --filter api build

FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production PORT=3000 STORAGE_ROOT=/app/apps/api/storage
WORKDIR /app

COPY --from=build --chown=node:node /workspace/node_modules ./node_modules
COPY --from=build --chown=node:node /workspace/apps/api/node_modules ./apps/api/node_modules
COPY --from=build --chown=node:node /workspace/apps/api/package.json ./apps/api/package.json
COPY --from=build --chown=node:node /workspace/apps/api/dist ./apps/api/dist
COPY --from=build --chown=node:node /workspace/apps/api/dist/public ./apps/api/public
COPY --from=build --chown=node:node /workspace/packages/contracts ./packages/contracts
COPY --from=build --chown=node:node /workspace/prisma ./prisma

RUN mkdir -p /app/apps/api/storage/uploads && chown -R node:node /app/apps/api/storage
USER node
EXPOSE 3000
CMD ["node", "apps/api/dist/main.js"]
