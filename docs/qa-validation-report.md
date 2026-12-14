# Relatório de Validação QA — RBAC, Segurança Real, CORS, A11y/Mobile 360px e Carga Isolada

- **Branch:** `work/qa-rbac-a11y-mobile-load`
- **Worktree:** `D:\.GITHUB\sistemas\loja-comercial-do-norte-qa`
- **Base:** `627bc5a`
- **Data:** 2026-12-14

## 1. Resumo das Entregas

| Arquivo | Finalidade | Status |
|---|---|---|
| `apps/api/test/forms-security-real.spec.ts` | Substitui o padrão com `SessionGuard`/`PermissionGuard` `always-allow` e mock divergente de CRM por suíte com guards reais e contrato real de `CrmService` + `CrmController` | 5/5 aprovados |
| `apps/api/test/rbac-matrix.spec.ts` | Matriz RBAC em 13 rotas críticas `/api/v1/admin/*` testando 401 anônimo, 403 `CUSTOMER`, 403 permissão errada e 200 autorizado com `SessionGuard` + `PermissionGuard` reais | 13/13 aprovados |
| `apps/api/test/cors-preflight.spec.ts` | Valida preflight `OPTIONS` real via `configureApp(app)` para `APP_ORIGIN`/`ADMIN_ORIGIN` vs origens hostis e bloqueio `403 CSRF_ORIGIN_BLOCKED` | 4/4 aprovados |
| `e2e/a11y-and-mobile.e2e.ts` | E2E Playwright em viewport `360x800` usando `./fixtures` isoladas: sem overflow horizontal, `<main>`, `<h1>`, `alt` em `<img>`, labels acessíveis e foco via `Tab` em rotas públicas e Admin | Typecheck aprovado (execução browser documentada abaixo) |
| `scripts/qa/load-smoke.mjs` | Script Node.js puro para smoke de carga em `/api/v1/health` e `/api/v1/catalog/products` com trava anti-produção (`127.0.0.1`/`localhost`/`[::1]`) | Dry-run, trava hostil e execução local aprovados |

## 2. Comandos Executados e Contagens Exatas

### 2.1 Vitest (Guards Reais, Matriz RBAC e CORS Preflight)
```bash
pnpm --filter api exec vitest run test/forms-security-real.spec.ts test/rbac-matrix.spec.ts test/cors-preflight.spec.ts
```
- **Resultado:** `3 passed (3)` arquivos, `22 passed (22)` testes, `0` falhas, `0` pulados (`Duration: 5.91s`).
  - `test/forms-security-real.spec.ts`: 5/5 aprovados.
  - `test/rbac-matrix.spec.ts`: 13/13 aprovados (cobrindo 52 verificações HTTP: 4 perfis x 13 rotas).
  - `test/cors-preflight.spec.ts`: 4/4 aprovados.

### 2.2 Typecheck
```bash
pnpm --filter api typecheck
pnpm --filter api exec tsc --noEmit --target ES2022 --module commonjs --moduleResolution node --emitDecoratorMetadata --experimentalDecorators --esModuleInterop --strict --skipLibCheck test/forms-security-real.spec.ts test/rbac-matrix.spec.ts test/cors-preflight.spec.ts
pnpm exec tsc --noEmit --target ES2022 --module nodenext --moduleResolution nodenext --skipLibCheck e2e/a11y-and-mobile.e2e.ts
```
- **Resultado:** exit `0` em todos os 3 comandos.

### 2.3 Smoke de Carga Isolado (`scripts/qa/load-smoke.mjs`)
1. **Dry-run:** `node scripts/qa/load-smoke.mjs --dry-run` -> exit `0` (`mode: "dry-run"`, `safetyGuard: "local-only-verified"`).
2. **Trava de segurança contra produção:** `node scripts/qa/load-smoke.mjs --base-url https://comercialdonorte.com.br` -> exit `1` (`BLOQUEADO POR SEGURANÇA: load-smoke só pode rodar contra localhost/127.0.0.1/[::1]. Host recebido: "comercialdonorte.com.br"`).
3. **Execução local isolada contra `e2e/fixture-api.mjs` (`http://127.0.0.1:3189`, 40 reqs/endpoint, concorrência 8):**
   - `/api/v1/health`: 40/40 OK, erro `0%`, throughput `379.41 req/s`, p50 `7.73 ms`, p95 `32.65 ms`.
   - `/api/v1/catalog/products`: 40/40 OK, erro `0%`, throughput `1308.72 req/s`, p50 `5.84 ms`, p95 `7.68 ms`.

## 3. Smoke Somente Leitura ao Vivo (`https://comercialdonorte.com.br/`)

Executado apenas com `GET`, `HEAD` e `OPTIONS` (sem criação de dados, sem envio de formulários e sem carga):

| Verificação | Método | Status HTTP | Cabeçalhos / Resultado Observado |
|---|---|---|---|
| `/` | GET | `200` | `x-content-type-options: nosniff`, `content-security-policy` presente |
| `/loja` | GET | `200` | `x-content-type-options: nosniff`, `content-security-policy` presente |
| `/compras` | GET | `200` | `x-content-type-options: nosniff`, `content-security-policy` presente |
| `/marcas` | GET | `200` | `x-content-type-options: nosniff`, `content-security-policy` presente |
| `/login` | GET | `200` | `x-content-type-options: nosniff`, `content-security-policy` presente |
| `/api/v1/health` | GET | `200` | `x-robots-tag: noindex, nofollow`, `x-content-type-options: nosniff`, CSP presente |
| `/api/v1/catalog/products` | GET | `200` | `x-robots-tag: noindex, nofollow`, `x-content-type-options: nosniff`, CSP presente |
| `/admin/` | HEAD | `200` | `x-robots-tag: noindex, nofollow`, `x-content-type-options: nosniff` |
| `/api/v1/auth/me` (anônimo) | GET | `401` | Acesso anônimo bloqueado |
| `/api/v1/admin/catalog/products` (anônimo) | GET | `401` | Acesso anônimo bloqueado |
| `https://www.comercialdonorte.com.br/loja?busca=teste` | GET | `308` | `location: https://comercialdonorte.com.br/loja?busca=teste` |
| `https://lojacomercialdonorte.suporteide.digital/loja?busca=teste` | GET | `308` | `location: https://comercialdonorte.com.br/loja?busca=teste` |
| `OPTIONS /api/v1/quotes` (`Origin: https://comercialdonorte.com.br`) | OPTIONS | `204` | `access-control-allow-origin: https://comercialdonorte.com.br`, `access-control-allow-credentials: true` |
| `OPTIONS /api/v1/quotes` (`Origin: https://evil.example.com`) | OPTIONS | `404` | `access-control-allow-origin` ausente (`null`) |

## 4. Limites Encontrados

- **Sem PostgreSQL local ativo no worktree:** as suítes `apps/api/test/*.spec.ts` validam guards reais, DTOs, `configureApp` e contratos reais de `CrmService` com `PrismaService` controlado em memória; testes integrados com banco descartável real permanecem dependentes de instância Postgres local ou pipeline CI.
- **Execução de `e2e/a11y-and-mobile.e2e.ts`:** validada por `tsc --noEmit`; a execução em navegador contra Next.js + Vite dev servers não foi rodada nesta entrega porque `playwright.config.ts` (fora do escopo exclusivo deste worktree) filtra `testMatch` apenas para `auth-and-admin|catalog-and-search|product-and-quote`. Ao integrar na `main`, incluir `a11y-and-mobile` no `testMatch` ou rodar via `E2E_MODE=isolated` com `--project` apropriado.
