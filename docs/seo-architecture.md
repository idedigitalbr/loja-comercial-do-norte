# Arquitetura de SEO — Comercial do Norte

> Fase 2 (implementação) executada no worktree isolado `loja-comercial-do-norte-seo`
> (branch `feat/seo-performance-comercial-do-norte`), sem commit/push/deploy.
> Domínio canônico: **https://comercialdonorte.com.br**

## 1. Arquitetura SEO

- **Storefront Next.js (SSR dinâmico)** em `apps/storefront`: páginas públicas
  (`/`, `/loja`, `/produto/[slug]`, `/categoria/[slug]`, `/marca/[slug]`,
  `/segmento/[slug]`, `/tag/[slug]`, `/post/[slug]`, `/evento/[slug]`, `/video`)
  renderizam metadados e JSON-LD no servidor; a API NestJS (`/api/v1/`) é a única
  fonte de dados comerciais (produtos, posts, eventos, taxonomias).
- **Admin Vite** (`apps/admin`) fora do índice: `noindex, nofollow` no
  `index.html` e no cabeçalho do Caddy para `/admin/*`.
- **Roteamento/Google:** `www` e o subdomínio legado redirecionam (308) para o
  domínio canônico no Caddy; `robots.txt` e `sitemap.xml` são gerados pelo
  Next.js (`app/robots.ts`, `app/sitemap.ts`) sempre com URLs absolutas
  `https://comercialdonorte.com.br/...`.
- **Módulo central:** `apps/storefront/lib/seo/`
  - `metadata.ts` — `SITE_URL`, `absoluteUrl`, `stripHtmlToMetaDescription`,
    `buildPageMetadata`, `buildNoIndexMetadata`, verificação do Google.
  - `structured-data.ts` — construtores tipados de JSON-LD (Organization,
    WebSite, Product, CollectionPage, Article, Event, BreadcrumbList).
  - `json-ld.tsx` — componente que imprime `<script type="application/ld+json">`.
- **Sem dados inventados:** nenhum preço falso (produto sob cotação não tem
  `offers`), nenhum estoque/avaliação/endereço/CNPJ não confirmado no schema.
  Esteira: Fase 1 (catálogo + cotação, sem preços falsos) preservada.

## 2. Metadados

- `app/layout.tsx`: `metadataBase` canônico, `title.template` (`%s | Comercial
  do Norte`), `description` padrão, `openGraph`/`twitter` padrão, `icons`
  (favicon.ico, favicon.png, favicon-192, apple-touch-icon), `manifest`
  (`app/manifest.ts`) e `verification.google` opcional via
  `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- Cada página pública usa `buildPageMetadata({ title, description, path, image, type })`:
  título único (sem duplicar a marca), descrição limpa via
  `stripHtmlToMetaDescription` (remove tags HTML de descrições ricas),
  canonical absoluta, Open Graph (`pt_BR`) e Twitter Card
  (`summary_large_image`).
- Páginas pessoais/fluxo: `/compras` com `robots: { index: false, follow: true }`
  (layout próprio em `app/compras/layout.tsx`); `/conta`, `/login`, `/cotacao`,
  `/admin` e `/api/` bloqueados no `robots.txt`.
- Home: 1 `<h1>` semântico (`sr-only`, sem alterar o layout visual) + canonical `/`.

## 3. Dados estruturados (JSON-LD)

| Página | Tipos | Observações de verdade |
|---|---|---|
| `/` | `Organization`, `WebSite` (`SearchAction` → `/loja?q={search_term_string}`) | Logo/telefone/Instagram somente se existirem no `site/config` da API |
| `/produto/[slug]` | `Product`, `BreadcrumbList` | `offers` **somente** com preço fixo real (`FIXED_PRICE` + centavos > 0) e disponibilidade real do `stockStatus`; sob cotação, sem `offers`, sem `aggregateRating` |
| `/loja`, `/categoria/[slug]`, `/marca/[slug]`, `/segmento/[slug]`, `/tag/[slug]` | `CollectionPage`, `BreadcrumbList` | Nome/descrição reais da taxonomia |
| `/post/[slug]` | `Article`, `BreadcrumbList` | Autor, `datePublished`, imagem e seção reais do post |
| `/evento/[slug]` | `Event`, `BreadcrumbList` | `Event` só quando há `eventDate` ISO válida; sem data, o builder retorna `null` (nada inventado) |

## 4. Estratégia de imagens

- **Otimização em lote com `sharp`** nos arquivos de `public/assets`
  (storefront + admin), preservando caminhos (nenhuma referência quebra):
  recompressão + redimensionamento proporcional; PNGs com transparência
  (mascotes/cutouts) mantidos em PNG menor; fotos em JPEG/WebP otimizados.
- **Serviço via `next/image`:** `images.formats: ['image/avif', 'image/webp']`
  e `minimumCacheTTL` configurados em `next.config.ts`; `sharp` adicionado às
  dependências do storefront para o optimizer funcionar no container
  standalone em produção (verificação na §6).
- **Prioridades:** hero/LCP com `priority` + `fetchPriority="high"` +
  `sizes` real; abaixo da dobra com `loading="lazy"`. Imagens vindas da API
  (`/storage/*`, produtos) seguem `unoptimized` de forma intencional (mesma
  origem via Caddy; teste de regressão cobre).
- **Limpeza confirmada por busca no código:** removidos mockups sem uso
  (`confeitaria/05-referencias/`), duplicatas de mascote
  (`geracoes-base/`, `nort-ai-input/`) e a cópia obsoleta
  `videos/nort-intro.mp4` (18,6 MB) — referências migradas para
  `nort-intro-compressed.mp4`/`.webm`, com `preload="none"` na intro.
- **Números reais medidos por script (antes = backup, depois = worktree):**

  | Conjunto | Antes | Depois | Economia |
  |---|---:|---:|---:|
  | Imagens storefront+admin (`public/assets`) | 264 arquivos · 131,74 MB | 243 arquivos · 20,02 MB | **−111,72 MB (−84,8%)** |
  | Pasta `public/assets` (tudo) | 304 arquivos · 132,96 MB | 289 arquivos · 21,44 MB | −111,5 MB |
  | Vídeos `public/videos` | 4 arquivos · 32,32 MB | 3 arquivos · 14,54 MB | −17,8 MB |
  | Placeholders admin (`placeholder-1..4.png`) | 5,15 MB | 0,71 MB | −86% |
  | Fontes Lufga usadas no CSS (6 pesos) | 413 KB (.otf) | 216 KB (.woff2) | −48% |

  Backup completo pré-conversão preservado fora do Git em
  `D:\.GITHUB\sistemas\loja-comercial-do-norte-seo-backup\` (308 arquivos · 165,3 MB).

## 5. Pipeline de otimização

1. **Backup** integral das pastas `public/assets` e `public/videos` fora do repo.
2. **Inventário** por script (contagem, formatos, tamanho por arquivo) e busca
   de referências no código antes de remover qualquer arquivo.
3. **Conversão/recompressão com `sharp`** (qualidade visual preservada,
   transparência mantida nos PNGs de mascote).
4. **Fontes:** os 6 pesos `Lufga-*` efetivamente declarados em
   `public/assets/css/design-system.css` foram convertidos para `.woff2`
   (fonttools/brotli); o CSS passou a listar `woff2` primeiro e `.otf` como
   fallback, mantendo `font-display: swap`. Os demais 12 arquivos `.otf`
   não declarados nesse CSS não foram tocados.
5. **Vídeo:** cópia pesada removida após migração de referências; intro com
   `preload="none"` e fontes comprimidas (webm primeiro, mp4 fallback).
6. **Revisão de componentes:** `<Image>`/`next/image` nos heros com
   prioridade LCP; modais do editor Elementor fora do bundle público
   (`next/dynamic` + `ssr:false`, montados só em modo de edição);
   geolocalização automática removida (só após ação explícita: CEP manual).

## 6. Cache

- **Next.js (`next.config.ts`):** `/_next/static/*` com
  `Cache-Control: public, max-age=31536000, immutable` (arquivos com hash);
  `minimumCacheTTL: 604800` para imagens geradas pelo optimizer.
- **`/assets/*`:** `max-age=86400, stale-while-revalidate=604800` (proposital:
  os nomes em `/assets` **não têm hash** — cache de 1 ano prenderia o visitante
  na versão antiga ao trocar uma imagem; 1 dia + revalidação equilibra
  performance e atualização).
- **Caddy (`ops/hostinger/Caddyfile.integrated`, apenas no worktree):**
  cache longo para `/storage/*` e `/assets/*`, `X-Robots-Tag: noindex, nofollow`
  em `/admin/*` e `/api/v1/*`; preservados `encode zstd gzip`, TLS, redirect
  308 de `www` e todas as rotas atuais. **Não aplicado à VPS nesta fase.**
- **HTML/API:** sem `immutable` (páginas dinâmicas e respostas da API seguem
  com o cache padrão do Next.js/ISR).

## 7. Core Web Vitals

Baseline medido na Fase 1 (Lighthouse, produção): Home mobile 63 (LCP 2,8 s,
TBT 1.040 ms, ~19 MB), Home desktop 72 (LCP 3,9 s, ~21,7 MB), `/loja` mobile
70 (LCP 3,1 s, TBT 1.130 ms). Gargalos atacados nesta fase:

- **LCP:** hero com `priority`/`fetchPriority="high"`, imagens da Home
  reduzidas de 131,7 MB para 20,0 MB no conjunto, intro sem preload de vídeo.
- **TBT/INP:** editor Elementor (modais/painéis) fora do JS público via
  `next/dynamic`; sem geolocalização automática no carregamento.
- **CLS:** imagens com `width/height` ou `fill`+`sizes` nos componentes
  revisados; fontes com `font-display: swap` (e `.woff2` quando o CSS
  `design-system.css` for efetivamente carregado).
- Medição do **depois** (Lighthouse mobile+desktop em build local isolado,
  `127.0.0.1:3099`) registrada no relatório final da Fase 2.

## 8. Palavras-chave e estratégia orgânica (White Hat)

- **Clusters por intenção real do catálogo:** embalagens/descartáveis
  (caixas de pizza, copos/tampas para açaí e café, sacolas), artigos para
  festa, limpeza profissional e mercearia — páginas `/categoria/*`,
  `/segmento/*` (pizzarias, lanchonetes, padarias, delivery, buffets,
  confeitaria, açaí), `/marca/*` e `/tag/*` com título/descrição próprios.
- **Conteúdo:** posts `Explica Aí Nort!` (`/post/*`) e eventos/workshops
  (`/evento/*`) entram no sitemap e no schema (`Article`/`Event`); links
  internos das listagens (`/post`, `/eventos`, `/marcas`, `/segmentos`).
- **Sem Black Hat:** nada de keyword stuffing, doorway pages, links comprados
  ou schema com avaliações/preços fictícios. Autoridade se constrói com
  catálogo completo, conteúdo útil e presença local legítima (Google Business
  Profile com NAP confirmado — pendência externa, §11).
- **CTR orgânico:** títulos com benefício + marca, descrições limpas ≤160
  caracteres, OG/Twitter com cards grandes (`summary_large_image`).

## 9. Testes automatizados

- **Vitest** `apps/storefront/lib/seo/seo.spec.ts`: títulos sem duplicação,
  descrições sem HTML, canonicals absolutas no domínio canônico, OG/Twitter,
  JSON-LD (`Product` sem preço falso em cotação; `offers` só com preço fixo
  real), `BreadcrumbList`, `Article`, `Event` (recusa sem data),
  `Organization`, `WebSite` com `SearchAction`; **orçamento de peso**:
  `public/assets` ≤ 40 MB no total e nenhuma imagem > 1 MB.
- **Vitest** `apps/storefront/app/robots-sitemap.spec.ts`: regras do
  `robots.ts` (bloqueia `/cotacao`, `/compras`, `/conta`, `/login`, `/admin`,
  `/api/`), coerência do `sitemap.ts` (sem `/cotacao`, sem `localhost`,
  com posts/eventos/tags publicados, sem rascunhos `DRAFT`).
- **Playwright** `e2e/seo-and-performance.e2e.ts`: status HTTP, canonical,
  `og:*`, `twitter:*`, `application/ld+json`, H1, `noindex` em `/compras`,
  `robots.txt`/`sitemap.xml`, `alt` em imagens e `Product` sem preço fictício;
  respeita `E2E_MODE=isolated` e a trava `e2e/safety.test.mjs` (somente leitura/loopback).

## 10. Procedimentos de manutenção

1. **Nova imagem:** otimizar antes do commit (alvo: < 200 KB fotos; mascotes
   PNG com transparência redimensionados ao maior uso real); nunca commitar
   mockups de referência em `public/`.
2. **Novo produto/post/evento:** publicar somente com dados reais — preço só
   quando for fixo de verdade; evento só entra no schema com data ISO real.
3. **Orçamento de peso:** rodar `pnpm --filter storefront test` — o teste de
   orçamento falha se `public/assets` passar de 40 MB ou alguma imagem de 1 MB.
4. **Verificação do Google (opcional):** definir
   `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` no ambiente do storefront.
5. **Cache de `/assets`:** ao trocar uma imagem no mesmo caminho, lembrar do
   `max-age=86400` — para forçar atualização imediata, versionar o nome do arquivo.
6. **Reconciliação com a frente de Segurança:** este worktree não toca nos 8
   arquivos reservados à Segurança; a integração em `main` é coordenada pelo
   Orquestrador (commit/push/deploy fora do escopo desta fase).

## 11. Monitoramento e pendências externas

**Checklist Google Search Console** (pós-publicação, ação do responsável):
- [ ] Adicionar a propriedade `https://comercialdonorte.com.br` (verificação por
      `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` ou método DNS).
- [ ] Enviar `https://comercialdonorte.com.br/sitemap.xml` em Sitemaps.
- [ ] Testar URLs (`/` , `/loja`, um `/produto/*`, um `/post/*`) no inspetor de URL.
- [ ] Validar rich results (Product/Article/Event/Breadcrumb) no relatório de experiência.
- [ ] Acompanhar Cobertura (indexadas x bloqueadas: `/compras`, `/cotacao`, `/conta`
      devem estar **excluídas**), Core Web Vitals (campo) e consultas/CTR por cluster.

**Google Merchant Center** (pendência externa — não inventar feed aqui):
- [ ] Criar conta/negócio e o feed (arquivo/agendado) a partir da API real
      somente para produtos com preço fixo; produtos sob cotação ficam fora
      do feed de produtos (sem preço) ou com o atributo de disponibilidade correto.

**Dados oficiais pendentes de confirmação** (bloqueiam schema mais rico):
- [ ] Endereço completo/CNPJ/telefones oficiais para `LocalBusiness`
      (hoje `Organization` sai sem endereço/CNPJ por falta de confirmação).
- [ ] Horários de funcionamento das lojas (Bernardo Sayão e Jurunas).

**VPS/Deploy:** aplicar o `Caddyfile.integrated` atualizado somente no deploy
coordenado; rollback = restaurar o backup de mídias em
`loja-comercial-do-norte-seo-backup\`.

## 12. Auditoria de fechamento (14/12/2026, SEO Specialist)

Medições reais de laboratório (Chrome local + Lighthouse 13.8.0, sem CrUX —
dado de campo só existe no Search Console/PageSpeed com acesso). Baseline =
produção atual (`https://comercialdonorte.com.br`, código anterior ao deploy
desta branch); depois = build local desta branch (servidor standalone,
API real via proxy, cache do otimizador de imagem quente na 2ª rodada da
home mobile). Não comparar como se fosse a mesma infraestrutura.

| Página | Antes (produção) | Depois (local, lab) |
| --- | --- | --- |
| Home mobile | perf 71 · SEO 100 · LCP 1,9 s · CLS 0,006 · TBT 740 ms · 19.469 KiB | perf 87 · SEO 100 · LCP 2,3 s · CLS 0,006 · TBT 380 ms · 2.458 KiB |
| Home desktop | perf 69 · SEO 100 · LCP 3,9 s · CLS 0,001 · TBT 120 ms · 22.260 KiB | perf 89 · SEO 100 · LCP 2,2 s · CLS 0,002 · TBT 0 ms · 3.185 KiB |
| `/loja` mobile | perf 93 · SEO 92 (canonical relativa) · LCP 1,4 s · 934 KiB | canonical absoluta no domínio (SEO 100 na home local); medição completa pós-deploy |
| Produto mobile | perf 98 · SEO 92 (canonical relativa) · LCP 2,3 s · 650 KiB | idem: canonical absoluta + JSON-LD Product/Breadcrumb |

- **Inventário de imagens (git, HEAD × worktree):** 210 imagens modificadas
  de 105,53 MB para 18,13 MB (**−87,40 MB, −82,8%**; JPG 93 arq. 42,3→5,52 MB,
  PNG 102 arq. 61,63→11,75 MB, WebP 15 arq. 1,60→0,86 MB). Formatos finais:
  mesmos caminhos/formatos, otimizados com sharp; AVIF/WebP servidos pelo
  `next/image` em runtime. Qualidade: reconversão sem troca de dimensões
  nos heroes (checagem visual amostral por diffstat/tamanho; sem medição
  automática de similaridade). Não otimizados de propósito: SVG/ícones
  vetoriais e arquivos já WebP eficientes.
- **Exclusões em `public/` (22 arquivos, 42,09 MB, recuperáveis no histórico
  git/main):** `nort-intro.mp4` (18,6 MB) substituído pelas versões já
  versionadas `nort-intro-compressed.mp4` (10,9 MB) e `.webm` (4,2 MB) em
  TODAS as referências (`nort-intro-video.tsx`, `home-configuration.ts`,
  `segments-carousel.tsx`, `app/video/page.tsx`); `geracoes-base/` do
  Mascote-3D-NORT (9 PNG), `confeitaria/05-referencias/` (4 PNG) e
  `nort-ai-input/` (8 PNG) sem nenhuma referência no código do app
  (grep em `apps/` = 0; inventário `arquivos.json`/`LEIA-ME.txt` atualizado).
  São assets-fonte/mockups que iam para produção sem uso.
- **Cache ajustado:** `immutable` longo só em `/_next/static` (hash no nome);
  `/assets/*` com `max-age=86400, stale-while-revalidate=604800` (Next e
  Caddy) porque os nomes são fixos e o conteúdo muda; `/storage/*` com
  7 dias sem `immutable` no Caddy; `minimumCacheTTL` do otimizador em
  604800 (7 dias). `X-Robots-Tag: noindex, nofollow` em `/api/v1/*` e
  `/admin/*` no Caddy.
- **Outros ajustes seguros:** fim do pedido automático de GPS ao abrir o
  site (`location-provider.tsx`, corrige edição quebrada anterior); editor
  Elementor fora do bundle público via `next/dynamic` + guarda
  `canEdit` (`storefront-shell.tsx`); heroes com `next/image`
  (`fill`+`sizes`, prioridade só no 1º slide); fontes Lufga em WOFF2
  (~35 KB cada vs ~69 KB OTF) com fallback OTF; `sharp` como dependência
  do storefront + `outputFileTracingIncludes` para o binário no Docker.
- **Validação:** `pnpm typecheck` limpo, `pnpm lint` limpo, `pnpm test`
  341/341 (69 arquivos, incluindo `lib/seo/seo.spec.ts` e
  `app/robots-sitemap.spec.ts`), `pnpm build` concluído (rotas dinâmicas
  + `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml` gerados).

## 13. Validação ao vivo em produção e otimizações LCP (Onda 2 — 14/12/2026)

### 13.1 Checklist técnico ao vivo (`https://comercialdonorte.com.br/`)

- **Redirects 308:** `https://www.comercialdonorte.com.br/loja?a=1` e `https://lojacomercialdonorte.suporteide.digital/loja?a=1` redirecionam com HTTP `308` para `https://comercialdonorte.com.br/loja?a=1` (preservando caminho e query string).
- **Segurança de indexação:** `/admin/` e `/api/v1/health` retornam `X-Robots-Tag: noindex, nofollow`.
- **Arquivos de rastreamento:** `robots.txt` (HTTP 200, `br`), `sitemap.xml` (HTTP 200, `gzip`, 847 URLs absolutas em `https://comercialdonorte.com.br`) e `manifest.webmanifest` (HTTP 200, `gzip`) ativos.
- **Metadados & JSON-LD verificados em produção:**
  - `/` (Home): canonical `https://comercialdonorte.com.br`, ícones (`/favicon.ico`, `/favicon.png`, `/favicon-192.png`, `/apple-touch-icon.png`), `og:title`, `og:image`, `twitter:card=summary_large_image`, JSON-LD `Organization` + `WebSite`.
  - `/loja`: canonical `https://comercialdonorte.com.br/loja`, JSON-LD `CollectionPage` + `BreadcrumbList`.
  - `/produto/colher-ref-strawplast-branca`: canonical absoluta, `og:image` no `/storage/uploads/...`, JSON-LD `Product` (sem preço fictício) + `BreadcrumbList`.
  - `/categoria/artigos-para-festa`: canonical absoluta, JSON-LD `CollectionPage` + `BreadcrumbList`.
  - *Observação:* `/eventos/workshops/aulas-confeitaria` retornou HTTP 200 com canonical absoluta, porém sem JSON-LD `Event` específico (landing institucional sem data de evento ISO estruturada no CMS).
- **Compressão HTTP & Fontes:** `br` (Brotli) ativo nas páginas HTML e API; `gzip` em `sitemap.xml` e `manifest.webmanifest`. Nenhuma fonte `.woff2` foi requisitada na Home em produção porque `design-system.css` não é importado no layout atual (usa fallback `system-ui`, mantendo CLS 0,006).

### 13.2 Auditoria de imagens `/storage/uploads/` em produção

- Amostra de 15 imagens reais retornadas por `GET /api/v1/catalog/products?limit=48`:
  - **15/15** retornaram HTTP `200`, `Content-Type: image/webp`, `Cache-Control: public, max-age=604800`.
  - Peso médio: **49,3 KB** (mínimo 33,6 KB; máximo **72,0 KB**); dimensões majoritariamente `700x700` (também `1000x1000`, `251x640`, `633x660`, `576x551`).
  - **0** imagens não-WebP na amostra de catálogo (`/storage/uploads/cn-cat/*`).
  - **Achado operacional:** `/storage/uploads/seed-brand/logo.webp` (referenciado no HTML da Home/Produto via `site.logoPath`) retornou **HTTP 404** (`application/json`).

### 13.3 Medições reais de produção (Lighthouse 13.8.0 — laboratório vs campo CrUX)

> **Nota sobre CrUX / PSI:** A API pública PageSpeed Insights sem chave retornou HTTP `429` (`quota_limit_value: 0`), portanto as medições abaixo são de **laboratório** via Lighthouse 13.8.0 contra a URL oficial de produção (`https://comercialdonorte.com.br/`). Dados de campo (CrUX) ficam disponíveis no painel do Search Console / PageSpeed Web UI conforme o tráfego orgânico acumular.

| Página (Produção pós-Onda 1) | Performance | SEO | Accessibility | Best Practices | FCP | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Home Mobile** (`/`) | **72** | 100 | 94 | 96 | 1,5 s | **3,1 s** | **880 ms** | 0,006 |
| **Home Desktop** (`/`) | **92** | 100 | 94 | 96 | 0,5 s | 1,7 s | 0 ms | 0,001 |
| **Catálogo Mobile** (`/loja`) | **94** | 100 | 96 | 96 | 1,2 s | 1,2 s | 300 ms | 0 |
| **Produto Mobile** (`/produto/colher-ref-strawplast-branca`) | **98** | 100 | 100 | 96 | 1,0 s | 1,8 s | 130 ms | 0 |

### 13.4 Correções de LCP/Performance aplicadas na branch `work/seo-prod-lcp-and-google`

1. **Remoção de `priority` em 6 imagens abaixo da dobra:** `segments-carousel.tsx` (1) e `video-articles-carousel.tsx` (5) injetavam `<link rel="preload" as="image">` concorrendo com o hero LCP da Home. Todas passaram para `loading="lazy"` + `sizes` adequados.
2. **Otimização `next/image` para `/assets/` nos 11 widgets abaixo da dobra:** criado helper `components/storefront/image-utils.ts` (`isUnoptimizedImageSrc`) mantendo `unoptimized` apenas para `/storage/`, `data:`, `blob:` e URLs externas, enquanto imagens locais em `/assets/` passam pelo otimizador Next.js (AVIF/WebP + resize por `sizes`) com `loading="lazy"`, atacando os **1.060 KiB** apontados em `image-delivery-insight` na Home mobile.
3. **`content-visibility: auto` nas seções abaixo da dobra:** classe `.cn-below-fold-section` (`globals.css`) aplicada em `elementor-section-wrapper.tsx` para seções `index >= 2` fora do modo de edição, reduzindo trabalho inicial de layout/renderização (`styleLayout` de 1.096 ms e `elementRenderDelay` de 465 ms).
4. **Limpeza de DOM público na Home:** `ElementorAddSectionBox` ao final de `home-view.tsx` agora só monta quando `isEditing && !previewMode`.
