FROM node:22-bookworm-slim AS build

WORKDIR /workspace
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/admin/package.json apps/admin/package.json
COPY apps/api/package.json apps/api/package.json
COPY apps/storefront/package.json apps/storefront/package.json
COPY packages ./packages
RUN pnpm install --frozen-lockfile --filter admin...

COPY apps/admin ./apps/admin
COPY apps/storefront/public/assets ./apps/storefront/public/assets
ARG VITE_BASE=/admin/
ARG VITE_STOREFRONT_URL=https://comercialdonorte.com.br
ENV VITE_BASE=${VITE_BASE}
ENV VITE_STOREFRONT_URL=${VITE_STOREFRONT_URL}
RUN pnpm --filter admin build

FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime
COPY apps/admin/nginx.conf /etc/nginx/conf.d/default.conf
RUN nginx -t
COPY --from=build /workspace/apps/admin/dist /usr/share/nginx/html/admin
EXPOSE 8080
