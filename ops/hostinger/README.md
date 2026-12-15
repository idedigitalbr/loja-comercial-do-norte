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

## 8. Backup, monitoramento e recuperacao (estado confirmado em 14/12/2026)

### O que ja roda

- backup.sh executa diariamente as 03:30 e antes de deploy; exige mais de 10 GiB livres, cria pg_dump custom e arquivo de uploads, valida listagens e SHA-256, usa umask 077 e lock. Falhas ficam no systemd journal, sem notificacao automatica.
- check-infra.sh e chamado a cada 5 min e valida Docker, Caddy, Fail2Ban, quatro containers, PostgreSQL sem portas publicadas, Portainer local, storefront/Admin/API e catalogo HTTPS.
- Logs Docker usam rotacao (10 MB x 3); Caddy tem rotacao por tamanho/idade. Caddy renova certificados automaticamente.
- Backup/restore de banco e midias foi previamente verificado; perda integral do host ainda nao foi ensaiada.

### Lacunas e limites seguros

- Nao ha retencao/expurgo automatico nem copia externa. Sugestao: 7 diarios, 4 semanais e 2 pre-deploy, desativada para preservar backups existentes e aguardar medicao de uso/folga. Nao remova copias sem aprovacao especifica.
- O backup nao inclui /etc/caddy/Caddyfile, systemd units nem configuracoes operacionais nao secretas. Segredos nao devem ser copiados para arquivo comum; mantenha-os no Vault/armazenamento de secrets autorizado.
- Nao ha monitoramento continuo de CPU/RAM/disco, limites Compose baseados em metricas, alarmes de backup, containers, disco ou expiracao SSL. SSH somente leitura retornou Permission denied (publickey,password). Nao estimar mem_limit/cpus sem free, df, nproc e docker stats atuais.
- Nao ha provedor externo de alerta ou armazenamento contratado. A configuracao atual deixa evidencia local via journal e checagem periodica.

### Proposta de recuperacao (nao ensaiada)

- RPO proposto: ate 24 horas, supondo backup diario concluido e integro. Se o job falhar, o objetivo deixa de valer ate existir copia valida.
- RTO estimado: 30-60 minutos para falha logica com VPS acessivel; 2-4 horas para perda do host e restauracao da infraestrutura, condicionadas a acesso e copia recuperavel. Estimativas, nao SLA nem tempos medidos.
- Falha de aplicacao: conferir Actions; executar sudo -n /opt/comercial-do-norte/ops/deploy-release.sh --check; consultar journalctl e docker compose logs. O deploy tenta rollback automatico se health falhar.
- Falha logica de banco/midia: localizar copia por timestamp, verificar SHA256SUMS, consultar pg_restore --list e restaurar primeiro em alvo isolado. Restauracao sobre producao requer backup previo e operador autorizado; nunca testar restore destrutivo em producao.
- Perda total da VPS: recuperar configuracoes versionadas e acesso por procedimento aprovado; restaurar PostgreSQL e uploads de copia valida, depois reconstruir servicos pela release gravada. Sem copia off-host nem bundle completo do Caddy/units, recuperacao integral depende do provedor e nao esta validada.

### Revisao de capacidade

Nao aplicar limites de CPU/RAM ate medir recursos e consumo de pico. Recolher nproc, free -h, df -h, du -sh /opt/comercial-do-norte/backups, docker stats --no-stream e limites atuais por container, em janela representativa; entao definir limites com margem para PostgreSQL/build. SSH foi negado nesta revisao; nenhuma alteracao remota foi aplicada.

## 9. Melhorias locais de backup, retencao dry-run e monitoramento (pendentes de sincronizacao na VPS)

### 9.1 Backup de configuracoes sem segredos (`ops/hostinger/backup.sh`)

- Executa sob `umask 077` e `flock` exclusivo (`backups/backup.lock`).
- Gera `database.dump` (`pg_dump --format=custom`), `uploads.tar.gz`, `configs.tar.gz`, `BACKUP_META` (`BACKUP_TYPE=daily|pre-deploy|manual`) e `SHA256SUMS` validado com `sha256sum -c`.
- **O que entra em `configs.tar.gz`:** `/etc/caddy/Caddyfile`, `ops/Caddyfile.integrated`, `compose.*.yaml`, `ops/current-release.env`, `ops/previous-release.env`, `ops/release-files.sha256` e units `systemd` (`comercial-norte*` / `comercial-do-norte*`).
- **Exclusao explicita de segredos:** nunca copia `secrets/` (`api.env`, `postgres-root`, `portainer-admin`), `.env`, `*.key`, `*.pem`, `*.p12`, `*.pfx` nem dados privados ACME. Qualquer linha `Environment=` com `SECRET|PASSWORD|TOKEN|KEY|AUTH|DATABASE_URL` dentro de units `systemd` e substituida por `[REDACTED_SECRET]`.

### 9.2 Retencao estritamente `--dry-run` (`ops/hostinger/backup-retention.sh`)

- Politica simulada: **7 backups diarios + 4 semanais + 2 pre-deploy**.
- **Seguranca:** o script recusa flags destrutivas (`--apply`, `--delete`, `--purge`, `--force`) e nunca apaga arquivos.
- **Integridade primeiro:** valida `SHA256SUMS` em cada snapshot antes de listar candidatos; snapshots sem `SHA256SUMS` ou com falha de checksum sao marcados como `[PROTECTED - INTEGRITY CHECK FAILED]` e nao entram na lista de expurgo.
- **Metadado e fallback legado:** le `BACKUP_TYPE` em `BACKUP_META`; backups antigos sem `BACKUP_META` usam fallback por horario UTC (`03:20–03:45 UTC` -> `daily`; demais horarios -> `pre-deploy`).

### 9.3 Metricas read-only em `ops/hostinger/check-infra.sh`

- Mantem todas as checagens de saude existentes e adiciona coleta somente leitura (condicionada a `command -v` / permissao de leitura, sem falhar o check principal caso alguma ferramenta opcional nao esteja presente):
  - CPU (`nproc`, `/proc/loadavg`), RAM/swap (`free -h`), disco (`df -hP`), tamanho de `backups/` (`du -sh`), `docker stats --no-stream` dos 4 containers, validade do certificado TLS (`openssl s_client`) e contagem agregada de respostas `5xx` nas ultimas 2000 linhas de `/var/log/comercial-do-norte/access.log` (sem expor IPs).

## 10. Procedimento operacional de restore, RPO e RTO

- **RPO alvo:** ate **24 horas** (backup diario `03:30 UTC` + backup `pre-deploy` antes de cada deploy com mudanca de runtime).
- **RTO estimado (nao ensaiado em perda total de host):** **30–60 min** para falha logica na VPS atual; **2–4 h** para reconstrucao de host a partir de backup valido + secrets no Vault.
- **Passo a passo de restore (sempre validar primeiro em alvo isolado):**
  1. Selecionar o snapshot desejado em `/opt/comercial-do-norte/backups/<timestamp>/` e validar integridade:
     ```bash
     cd /opt/comercial-do-norte/backups/<timestamp>
     sha256sum -c SHA256SUMS
     pg_restore --list database.dump > /dev/null
     ```
  2. **Banco PostgreSQL (alvo isolado antes de producao):** criar banco temporario no container `comercial-norte-postgres`, restaurar com `pg_restore --no-owner --no-acl -d <db_temp> database.dump`, conferir contagens e aplicacao. Somente apos validacao e backup previo do estado atual, restaurar sobre `comercial_norte`.
  3. **Midias (`/opt/comercial-do-norte/storage`):** extrair `uploads.tar.gz` em diretorio temporario, conferir `uploads.list` e sincronizar preservando permissoes.
  4. **Configuracoes (`configs.tar.gz`):** extrair em pasta temporaria (`umask 077`), revisar `caddy/Caddyfile` e `systemd/*.service|*.timer`, aplicar manualmente apenas o necessario, rodar `caddy validate` e `systemctl daemon-reload` se houver alteracao de unit. Os segredos (`secrets/`) devem ser restaurados exclusivamente via Vault/canal seguro autorizado.
  5. Reconciliar servicos com `./ops/reconcile-release.sh` e validar `https://comercialdonorte.com.br/api/v1/health`.

## 11. Bloqueio de deploy dos scripts estaticos e passos para primeira sincronizacao autorizada

- **Bloqueio identificado:** `deploy-release.sh` faz checkout do repositorio em `/opt/comercial-do-norte/source`, mas **nao copia** `source/ops/hostinger/*.sh` para `/opt/comercial-do-norte/ops/`. Alem disso, o `sudoers` do usuario `dev` restringe a pipeline a `/opt/comercial-do-norte/ops/deploy-release.sh *`. Portanto, alteracoes nos scripts `.sh` no Git nao entram em vigor automaticamente na VPS via `deploy.yml`.
- **Passos seguros para primeira sincronizacao autorizada na VPS (operador com acesso root/sudo):**
  1. Apos merge/push aprovado na `main` e checkout atualizado em `/opt/comercial-do-norte/source`, inspecionar o diff dos scripts antes de copiar:
     ```bash
     diff -u /opt/comercial-do-norte/ops/backup.sh /opt/comercial-do-norte/source/ops/hostinger/backup.sh || true
     diff -u /opt/comercial-do-norte/ops/check-infra.sh /opt/comercial-do-norte/source/ops/hostinger/check-infra.sh || true
     diff -u /opt/comercial-do-norte/ops/deploy-release.sh /opt/comercial-do-norte/source/ops/hostinger/deploy-release.sh || true
     ```
  2. Copiar os scripts validados preservando dono `root:root` e permissao `0750` (ou `0700`):
     ```bash
     sudo install -o root -g root -m 0750 \
       /opt/comercial-do-norte/source/ops/hostinger/backup.sh \
       /opt/comercial-do-norte/source/ops/hostinger/backup-retention.sh \
       /opt/comercial-do-norte/source/ops/hostinger/check-infra.sh \
       /opt/comercial-do-norte/source/ops/hostinger/deploy-release.sh \
       /opt/comercial-do-norte/ops/
     ```
  3. Validar em modo estritamente read-only / dry-run sem apagar nada:
     ```bash
     sudo -n /opt/comercial-do-norte/ops/deploy-release.sh --check
     sudo /opt/comercial-do-norte/ops/backup-retention.sh --dry-run
     ```
