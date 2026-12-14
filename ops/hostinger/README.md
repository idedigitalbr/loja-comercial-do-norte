# Operação e CI/CD — VPS Hostinger (Comercial do Norte)

Guia objetivo para operação, deploy automático, verificação, secrets e rollback na VPS Hostinger (`189.12.124.12`).

## 1. Como funciona o CI/CD

1. **Pull Requests e pushes fora de `main`:** executam apenas o workflow [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) com PostgreSQL descartável (`postgres:17-alpine`). **Nunca publicam em produção.**
2. **Push na branch `main`:**
   - Roda o workflow **`CI`** completo (lint, typecheck, testes unitários, teste de backup/restore, E2E da API, Playwright isolado e build).
   - Se o **`CI`** concluir com **`success`**, o workflow [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) (**`Deploy VPS Hostinger`**) é disparado automaticamente via `workflow_run`.
   - O deploy usa concorrência exclusiva (`production-deploy`, `cancel-in-progress: false`) e lock de arquivo (`flock`) na VPS para impedir duas publicações simultâneas.

## 2. O que o script de deploy faz na VPS

O script versionado [`deploy-release.sh`](./deploy-release.sh) roda em `/opt/comercial-do-norte` via `sudo -n` (restrito exclusivamente a ele):

1. Compara o commit anterior (`ops/current-release.env`) com o novo `TARGET_SHA` e detecta quais serviços mudaram:
   - **`storefront`**: alterações em `apps/storefront/`, `packages/{ui,contracts,api-client}/`, manifests ou `.dockerignore`.
   - **`api`**: alterações em `apps/api/`, `packages/contracts/`, `prisma/`, manifests ou `.dockerignore`.
   - **`admin`**: alterações em `apps/admin/`, `packages/{ui,contracts,api-client}/`, `apps/storefront/public/assets/`, manifests ou `.dockerignore`.
   - **Migrations:** executa `prisma migrate deploy` apenas se houver alterações em `prisma/migrations/`.
2. Se nenhum arquivo de runtime mudou (ex.: apenas `README.md` ou `docs/`), atualiza apenas `RELEASE_SHA` e valida a saúde dos containers sem reconstruir nem reiniciar nenhum serviço.
3. Quando há mudança de código/serviço:
   - Executa obrigatoriamente `./ops/backup.sh` antes de alterar qualquer coisa (dump PostgreSQL + `uploads.tar.gz` com SHA-256 em `/opt/comercial-do-norte/backups/`).
   - Faz checkout limpo em `/opt/comercial-do-norte/source` no `TARGET_SHA`.
   - Reconstrói apenas os serviços afetados com tag igual ao commit curto (`${TARGET_SHA:0:7}`).
   - Nunca reinicia `postgres` ou serviços que não foram modificados.
   - Sobe os serviços atualizados com `--no-deps --wait` e executa [`check-infra.sh`](./check-infra.sh) + testes externos em `https://comercialdonorte.com.br/`.

## 3. Como publicar

- **Fluxo padrão (automático):** validar localmente (`pnpm lint`, `pnpm typecheck`, `pnpm test`), commitar na `main` e fazer `git push origin main`. O GitHub Actions faz o resto.
- **Re-execução manual controlada (opcional):** no GitHub, acesse **Actions → Deploy VPS Hostinger → Run workflow** (branch `main`) e escolha `force_services` (`auto`, `all`, `none` ou `storefront,api`).

## 4. Como verificar um deploy

- **No GitHub:** aba **Actions** → workflow **CI** verde e workflow **Deploy VPS Hostinger** verde (com o resumo contendo o `Commit SHA`).
- **Pela VPS (somente leitura):**
  ```bash
  sudo -n /opt/comercial-do-norte/ops/deploy-release.sh --check
  ```
- **Por HTTPS:**
  - Vitrine: `https://comercialdonorte.com.br/`
  - Painel Admin: `https://comercialdonorte.com.br/admin/`
  - Health da API: `https://comercialdonorte.com.br/api/v1/health` (`{"status":"ok","database":"up"}`)

## 5. Como funciona o rollback

- **Rollback automático (durante o deploy):**
  - Se o `build` ou `prisma migrate deploy` falhar, os containers no ar não são trocados e o repositório `source` volta para o commit anterior.
  - Se `docker compose up` ou `check-infra.sh` falhar após a troca, o script restaura automaticamente `ops/previous-release.env`, volta o `source` para o commit anterior, sobe as imagens anteriores já existentes no Docker e revalida `check-infra.sh`.
- **Rollback manual de emergência (incluindo banco, se necessário):**
  1. Restaurar `ops/previous-release.env` para `ops/current-release.env` e voltar o `source` para o `RELEASE_SHA` anterior.
  2. Executar `./ops/reconcile-release.sh`.
  3. Caso uma migration tenha alterado dados e precise reverter o banco, restaurar o `database.dump` correspondente em `/opt/comercial-do-norte/backups/<timestamp>/` usando `pg_restore` antes de reconciliar os containers.

## 6. Secrets necessários no GitHub Actions

Cadastrados em **Settings → Secrets and variables → Actions** (ou via `gh secret set`):

| Secret | Finalidade |
|---|---|
| `VPS_HOST` | IP da VPS Hostinger (`189.12.124.12`) |
| `VPS_USER` | Usuário SSH de deploy (`dev`) |
| `VPS_PORT` | Porta SSH (`22`) |
| `VPS_SSH_KNOWN_HOSTS` | Chave pública Ed25519 do servidor para `StrictHostKeyChecking=yes` |
| `VPS_SSH_PRIVATE_KEY` | Chave privada Ed25519 dedicada exclusivamente ao GitHub Actions |

Nunca armazene senhas ou chaves privadas no repositório. Para rotacionar a chave dedicada de deploy, gere um novo par Ed25519, adicione a `.pub` em `/home/dev/.ssh/authorized_keys` na VPS, atualize `VPS_SSH_PRIVATE_KEY` via `gh secret set` e remova a chave pública antiga de `authorized_keys`.

## 7. Como identificar falhas

1. **Falhou na etapa `CI`:** o deploy nem inicia e a produção fica intacta. Abra os logs do step que falhou no job `lint + typecheck + testes + build`.
2. **Falhou na etapa `Deploy VPS Hostinger`:**
   - Erro de SSH/host key: conferir se `VPS_SSH_KNOWN_HOSTS` e `VPS_SSH_PRIVATE_KEY` batem com a VPS.
   - Erro no build/healthcheck: consultar a saída do step remoto no GitHub Actions ou, na VPS, verificar:
     ```bash
     cd /opt/comercial-do-norte
     docker compose --env-file ops/current-release.env -f compose.infra.yaml -f compose.storefront.yaml -f compose.app.yaml logs --tail=100
     sudo journalctl -u caddy -n 50 --no-pager
     sudo ./ops/check-infra.sh
     ```
