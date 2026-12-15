# Comercial do Norte

Catálogo e solicitação de cotação da **Comercial do Norte** — distribuidora de plásticos, descartáveis, embalagens e mercearia em Belém/PA, atendendo atacado e varejo.

> **Fase 1 (escopo vigente): catálogo + cotação.** O visitante monta uma lista, envia a solicitação com os dados de contato e o time comercial fecha o atendimento no ERP. Não há checkout, Pix, cartão nem frete de venda nesta fase.

## Estado do repositório

**Estado atual (14/12/2026):** `main` contém o código Next.js/NestJS/Prisma, está sincronizada com `origin/main` e publicada na VPS. A tabela abaixo resume a arquitetura; frases históricas sobre migração não representam o estado atual. O escopo da Fase 1 é catálogo e cotação, sem checkout, cobrança ou cálculo comercial de frete.

Este repositório nasceu de uma base de e-commerce de outro cliente. A migração de arquitetura para Next.js, PostgreSQL e cotação foi integrada à `main` e publicada; o histórico das decisões está em [`docs/roadmap.md`](docs/roadmap.md):

| Camada | Arquitetura-alvo (decidida) | Estado atual no código |
|---|---|---|
| Storefront | Next.js + React + TypeScript | Next.js App Router em apps/storefront |
| Admin | React + Vite | React 19 + Vite |
| API | NestJS (mantido, fonte única da regra de negócio) | NestJS 11 + Express |
| Banco | PostgreSQL | PostgreSQL 18 na VPS; migrations versionadas em `prisma/migrations/` |
| ORM | Prisma | Prisma 6 |
| UI | Tailwind CSS + shadcn/ui + `packages/ui` | CSS manual + `packages/ui` parcial |
| Ícones | Lucide | Lucide |
| Monorepo | Turborepo + pnpm | Turborepo + pnpm |

Arquitetura e decisões estão em [`docs/memory-ai.md`](docs/memory-ai.md); evidências e marcos em [`docs/roadmap.md`](docs/roadmap.md). Pendências e aceite ficam no [Checklist Master](.MD/CHECKLIST.md).

## Estrutura

- `apps/storefront` — loja pública.
- `apps/admin` — painel administrativo (catálogo, banners, pedidos, configurações).
- `apps/api` — API REST NestJS + Prisma.
- `packages/contracts` — schemas Zod e contratos compartilhados.
- `packages/ui` — componentes, tokens e utilitários de interface.
- `packages/api-client` — cliente HTTP tipado.
- `prisma/` — schema, migrations e seed.
- `site-comercial-do-norte-html-referencia/` — site HTML aprovado; **fonte visual oficial**.
- `ops/hostinger/` — arquivos versionáveis da stack Docker (`compose.*.yaml`), `Caddyfile.integrated`, scripts de backup/checagem/reconciliação e manifesto SHA-256 da VPS Hostinger (sem segredos).
- `docs/` — documentação oficial do projeto (memória, roadmap e complementos de segurança).

## Produção (VPS Hostinger)

- **URLs públicas:** `https://comercialdonorte.com.br/` (Storefront principal), `/admin/` (Admin), `/api/v1/` (API) e `/storage/` (mídias), com `https://lojacomercialdonorte.suporteide.digital/` mantido como alternativa no Caddy.
- **Stack Docker (`comercial-do-norte`):** 4 containers principais (`comercial-norte-storefront`, `comercial-norte-api`, `comercial-norte-admin`, `comercial-norte-postgres`) + Portainer local (`127.0.0.1:9443`), servidos via Caddy com HTTPS.
- **Operação na VPS (`/opt/comercial-do-norte`):**
  - Código-fonte em `/opt/comercial-do-norte/source`, mídias em `/opt/comercial-do-norte/storage`, segredos em `/opt/comercial-do-norte/secrets/` e backups em `/opt/comercial-do-norte/backups/`.
  - Backup automático diário às 03:30 (`comercial-norte-backup.timer` / `ops/hostinger/backup.sh`) e checagem de saúde a cada 5 minutos (`comercial-norte-check-infra.timer` / `ops/hostinger/check-infra.sh`).
  - **CI/CD automático:** todo push na `main` passa pelo `CI` (`.github/workflows/ci.yml`) e, se aprovado, dispara automaticamente o deploy seletivo para a VPS via `.github/workflows/deploy.yml` (backup prévio, build apenas dos serviços alterados com tag do commit SHA, healthcheck e rollback automático). Guia completo em [`ops/hostinger/README.md`](ops/hostinger/README.md).

## Documentação — leia nesta ordem

1. [`docs/memory-ai.md`](docs/memory-ai.md) — contexto, escopo das fases, arquitetura definitiva, identidade visual e regras para agentes.
2. [`docs/roadmap.md`](docs/roadmap.md) — estado real do código, auditoria, riscos e plano de execução.
3. [`docs/security/threat-model.md`](docs/security/threat-model.md) e [`docs/security/lgpd-data-map.md`](docs/security/lgpd-data-map.md) — complementos de segurança e LGPD.
4. `site-comercial-do-norte-html-referencia/DESIGN-comercial-do-norte.md` — tokens, cores e tipografia oficiais.

## Desenvolvimento local

Pré-requisitos: **Node 22** (`.nvmrc`), **pnpm 10.15.1** e **PostgreSQL** local.

```bash
cp .env.example .env      # preencha DATABASE_URL, COOKIE_SECRET, CRON_SECRET,
                          # SETTINGS_ENCRYPTION_KEY (base64 de 32 bytes)
                          # e DEFAULT_ADMIN_PASSWORD / DEFAULT_CUSTOMER_PASSWORD (exigidas pelo seed)
pnpm install
pnpm bootstrap:local      # migrations + seed
pnpm dev                  # loja :3001 · admin :5174/admin · API na PORT (padrão 3000)
```

Antes de inicializar banco ou aplicar migrations, confira o ambiente e a memória do projeto. Esta missão de coordenação não executa essas operações.

## Regras rápidas

- Não instalar MedusaJS, Payload CMS ou TanStack Start.
- Não substituir o NestJS nem criar um segundo backend.
- Não manter MySQL nem React/Vite como arquitetura final.
- Não usar a identidade visual preto/dourado do cliente anterior; a identidade oficial (azul `#264887` / vermelho `#E33C34`) está em `docs/memory-ai.md`.
- Linguagem de cotação na interface: "Adicionar à Cotação", "Enviar Cotação" — nunca "Comprar".

## Manual rápido do Admin

1. Acesse `https://comercialdonorte.com.br/admin/` e entre com sua conta autorizada. Use **Sair da conta** em dispositivo compartilhado.
2. Em **Produtos**, confira categoria, marca, variantes, estoque, imagens e status antes de salvar. Rascunhos não aparecem no catálogo público. Os 32 itens do Checklist aguardam confirmação comercial, não publique sem validar códigos, fotos e especificações.
3. Use **Categorias**, **Marcas** e **Segmentos** para organizar a navegação. Evite apagar registros que possam estar referenciados; prefira arquivar quando disponível.
4. Em **CRM (Leads & Cotações)**, acompanhe solicitações e faça o atendimento. O site registra cotações, não pedidos pagos; confirme valores e condições pelo processo comercial.
5. Em **Posts** e **Eventos**, confira texto, autoria, datas, vídeos e imagens. Os conteúdos demonstrativos identificados no Checklist precisam de aprovação antes de publicar ou manter no ar.
6. Em **Configurações**, logo e favicon são referências de mídia próprias. Enviar arquivo atualiza a referência administrativa. A falta de `faviconPath` não significa que o favicon público está ausente: o site também serve arquivos estáticos. Não publique razão social, CNPJ, DPO, Política ou Termos sem dados e aprovação oficiais.
7. SMTP e recuperação de senha só funcionam depois da configuração real. Anonimização de conta continua desativada até aprovação da política de privacidade e retenção.
8. Em **Usuários**, atribua somente os perfis retornados pela API; cada perfil determina as permissões do operador. A página envia a lista `roles` esperada pelo backend. A documentação OpenAPI fica no Admin e exige a permissão `settings.manage`.

Procedimentos de implantação, diagnóstico e recuperação técnica estão em [`ops/hostinger/README.md`](ops/hostinger/README.md), para manter um único manual operacional.
