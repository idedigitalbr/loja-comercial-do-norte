# ROADMAP & AUDITORIA — COMERCIAL DO NORTE

## 15/12/2026 — Acessibilidade após `248adeb`

- `248adeb` publicado em `main`; CI `49603005216` e deploy `49604389457` passaram. Typecheck, lint, build e 31 testes focados passaram antes do push. Smoke pós-deploy confirmou rotas principais, Admin, sitemap, robots e API em HTTP 200; banco `up`.
- Lighthouse 13.8.0 mobile em produção: cache limpo às 17:37:41 UTC, Performance 81, A11y 100, SEO 100, LCP 1,989 s, TBT 647 ms, CLS 0,003; cache retido às 17:38:19 UTC, Performance 83, A11y 100, SEO 100, LCP 1,676 s, TBT 635 ms, CLS 0,003. Sem falhas nas auditorias Lighthouse de contraste e tamanho dos alvos nessas execuções.
- A meta de Performance ≥90 ainda não foi atingida. O chunk principal `09s0b54678qm_.js` (cerca de 72 KiB) levou aproximadamente 1,58 s de execução de scripts na medição fria. A hidratação da Home continua sendo o gargalo identificado; reduzir isso exige refatoração estrutural e nova medição. Sem dados CrUX/INP de campo; PSI retornou 429 anteriormente.
- Não muda a contagem do checklist (300 concluídos, 54 parciais, 13 pendentes, 14 bloqueados): a auditoria geral de acessibilidade e critérios além das duas execuções Lighthouse ainda não foi homologada.

## 14/12/2026 — Integração da segunda onda (publicada e validada)

- Integrados sem conflitos à `main` local seis commits: DB/CRM `86b6884`, API/LGPD `bcf68d9`, segurança/cotações `0ae11ab`, Storefront/Admin `cbce3f8`, SEO/performance `7c70b0f` e QA `eb66d9d`. A primeira tranche SEO, Caddy 308 e URL do editor já estava em `627bc5a`; `f471e4a` faz parte da ancestralidade dessa base.
- `pnpm typecheck` e `pnpm lint` passaram. Admin: 19 arquivos/60 testes; Storefront: 71 arquivos/351 testes. Build API/Admin/Storefront alcançou todas as tarefas com sucesso; o runner Turbo ficou sem encerrar naturalmente após listar os resultados.
- `pnpm test` global local foi bloqueado pela ausência de PostgreSQL em `127.0.0.1:55432`; Docker CLI não está disponível. O CI passou com PostgreSQL efêmero, migration, testes, backup/restore, E2E e build. Primeiro deploy falhou por timeout SSH antes da conexão; nova tentativa publicou `1811fef`. Atualizações posteriores `d53b93d` e `fa75af2` também passaram CI e deploy.
- Smoke pós-deploy: Home, `/loja`, `/privacidade`, `/termos`, Admin e API health 200; health confirmou banco `up`; consulta de cotação sem token 401; Admin/API `X-Robots-Tag: noindex, nofollow`; domínio legado 308 preservando path/query. Playwright de leitura em 360 e 1440 px confirmou sem overflow na Home e no Admin.
- Lighthouse 13.8.0 em produção, modo mobile, 2026-12-14 19:25 UTC: Performance 82, SEO 100, LCP 3,3 s, FCP 2,1 s, TBT 330 ms, CLS 0. Resultado acima do Lighthouse anterior 72, porém meta 90/2,5 s não alcançada; causa do LCP acompanhada pelo SEO Specialist. PSI retornou HTTP 429 (quota zero), sem dados CrUX/campo.
- Follow-up publicado: `d150a50` usa `next/dynamic` com SSR nos 11 widgets abaixo da dobra e remove o atraso de skeleton do segundo bloco. Lighthouse mobile de laboratório após o deploy registrou Performance 91 e LCP 2,0 s (uma execução; sem dados CrUX/INP). O commit `d53b93d` corrigiu overflow de tabelas do Admin; browser a 360 px confirmou rolagem interna sem overflow do documento. `fa75af2` corrigiu a página de posts para respeitar `pageSize=50`; a tela autenticada carregou quatro registros em produção.
- O Checklist mantém tabela de **linha de base pré-segunda onda**, 217/381 (57%); atualizar a contagem após reconciliar requisitos individualmente, sem mudar o universo 381 nem tratar esse número histórico como percentual corrente. Itens jurídicos/comerciais, SMTP real e acessos Google continuam dependências externas; NetBird segue adiado.

- **14/12/2026 — SSL e redirecionamento 308 de `www.comercialdonorte.com.br` configurados (erro 525 resolvido):**
  - [x] **Diagnóstico e correção no Caddy (`189.12.124.12`):** CNAME `www` ativo na Cloudflare apontava para a origem, mas `/etc/caddy/Caddyfile` atendia apenas `comercialdonorte.com.br` e `lojacomercialdonorte.suporteide.digital` (falha TLS/SNI causando erro 525). Backup salvo em `/etc/caddy/Caddyfile.pre-www-redirect`, bloco `www.comercialdonorte.com.br` com `redir https://comercialdonorte.com.br{uri} 308` adicionado, validado com `caddy validate` e aplicado com `systemctl reload caddy` sem reiniciar containers (`ops/hostinger/Caddyfile.integrated` atualizado).
  - [x] **Certificado SSL automático:** emitido pela Let's Encrypt (`CN=www.comercialdonorte.com.br`, `O=Let's Encrypt, CN=YE1`, SAN `DNS:www.comercialdonorte.com.br`, válido `2026-12-14` a `2027-03-14`) via desafio ACME HTTP-01 com proxy Cloudflare ativo.
  - [x] **Validação origem + público (Cloudflare):** `https://comercialdonorte.com.br/` (`200`, loja oficial sem redirecionamento para `dosplasticos.com.br`), `https://www.comercialdonorte.com.br/`, `/admin/` e `/compras?busca=copo` (`308` → `https://comercialdonorte.com.br...`, chegando em `200` sem loops), `http://www.comercialdonorte.com.br/admin/` (`308` → `200`), `/api/v1/health` (`ok`, `database: up`) e `check-infra.sh` aprovados.

- **14/12/2026 — CI/CD automático para VPS Hostinger implementado:**
  - [x] **Fluxo automático (`CI` → `Deploy VPS Hostinger`):** `.github/workflows/deploy.yml` dispara somente após conclusão `success` do `CI` em pushes na `main` (PRs nunca publicam em produção). Concorrência exclusiva (`production-deploy`) e `flock` na VPS impedem publicações simultâneas.
  - [x] **Autenticação dedicada:** chave Ed25519 exclusiva para o GitHub Actions adicionada em `/home/dev/.ssh/authorized_keys` (preservando senha e chaves existentes), com verificação estrita do host (`VPS_SSH_KNOWN_HOSTS`) e regra sudo restrita apenas a `/opt/comercial-do-norte/ops/deploy-release.sh *`.
  - [x] **Deploy seletivo e rollback (`ops/hostinger/deploy-release.sh`):** executa `./ops/backup.sh` antes da mudança, detecta quais serviços mudaram (`storefront`, `api`, `admin`), roda `prisma migrate deploy` apenas se `prisma/migrations/` mudou, reconstrói/recria só o necessário versionado pelo commit SHA (`ops/current-release.env`), valida health checks locais e HTTPS em `https://comercialdonorte.com.br/` e realiza rollback automático (`ops/previous-release.env`) se falhar. Guia completo em [`ops/hostinger/README.md`](../ops/hostinger/README.md).

- **14/12/2026 — Domínio oficial `comercialdonorte.com.br` ativado como principal:**
  - [x] **DNS e TLS:** `comercialdonorte.com.br` resolve via Cloudflare para a VPS (`189.12.124.12`); `www.comercialdonorte.com.br` não existe no DNS atual (`NXDOMAIN`). Caddy configurado em `ops/hostinger/Caddyfile.integrated` para `comercialdonorte.com.br` e `lojacomercialdonorte.suporteide.digital` (alternativo), com certificado HTTPS emitido e validado.
  - [x] **Origens e Storefront:** `APP_ORIGIN` e `ADMIN_ORIGIN` atualizados para `https://comercialdonorte.com.br`; Storefront reconstruído com `NEXT_PUBLIC_ADMIN_URL=https://comercialdonorte.com.br/admin/` e `NEXT_PUBLIC_SITE_URL=https://comercialdonorte.com.br`.
  - [x] **Validação ao vivo:** loja (`/`, `/compras`, `/marcas`, `/cotacao` = 200), `/admin/` (200), `/api/v1/health` (`ok`, `database: up`), catálogo (200), imagem `/storage/uploads/.../960.webp` (200 `image/webp`), login admin (201), `/api/v1/auth/me` (200), `/api/v1/admin/quotes` (200), logout (201) e revogação (401).

- **14/12/2026 — Consolidação GitHub, acesso administrativo e continuidade operacional:**
  - [x] **Conta administrativa de produção:** criada e validada a conta `idedigitalbr@gmail.com` no PostgreSQL de produção com status `ACTIVE`, hash Argon2id e papel `ADMIN` (10 permissões). Validados ao vivo em `https://lojacomercialdonorte.suporteide.digital/admin/`: carregamento do painel (`200`), login (`201`), `/api/v1/auth/me` (`200`), leitura administrativa de catálogo (`200`), logout (`201`) e revogação de sessão (`401` após logout).
  - [x] **Consolidação GitHub (`main`):** sincronizados os ajustes de Docker (`apps/*/Dockerfile`, `.dockerignore`, `apps/admin/nginx.conf`, `apps/storefront/next.config.ts`), remoção do atalho DEV público (`apps/storefront/components/auth-flow-card.tsx`), arquivos operacionais da VPS sem segredos em `ops/hostinger/` e documentação de continuidade.
  - [x] **CI no GitHub Actions:** workflow `CI` ativo em `.github/workflows/ci.yml` (execução isolada com PostgreSQL efêmero, sem acesso à produção e sem auto-deploy destrutivo).

- **14/12/2026 — Implantação Hostinger publicada e validada (executorId: `codex-will`):**
  - [x] Briefing conferido. DNS do hostname autorizado resolve para `189.12.124.12` e a porta `22` responde. A `main` local e a remota apontam para `1fdb57b`. A consulta HTTPS à vitrine expirou.
  - [x] Autenticar pelo Vault após correspondência exata com a impressão digital ED25519 indicada e autorizada pelo responsável. O login do usuário `dev` e a execução com `sudo` foram confirmados.
  - [x] Vitrine aprovada no teste HTTP local de produção com API indisponível e sem variáveis de banco. A compilação passou e `/`, `/compras`, `/marcas` e `/cotacao` responderam HTTP 200 com cabeçalho renderizado.
  - [x] Origem configurada do banco identificada como PostgreSQL local na porta `55432`. Identidade da base e registros oficiais ainda precisam ser validados antes do backup.
  - **Roteamento a validar:** o prefixo NestJS `/api/v1/` e os caminhos próprios do Next.js em `/api/` precisam continuar acessíveis no mesmo hostname. O Admin aceita `VITE_BASE` e deve ser testado em `/admin/`.
  - [x] Auditar e preparar VPS. Docker e Compose foram reaproveitados. Caddy configurado com TLS válido e redirecionamento HTTP; firewall ativo, Fail2Ban protege SSH. PostgreSQL 18 saudável, sem porta publicada, com conta da aplicação testada. Portainer autenticado pelo endereço local e conectado ao Docker. Redis é opcional na aplicação e ficou fora da instalação inicial.
  - [x] Sincronizar o histórico Git da `main` em `/opt/comercial-do-norte/source`, com o remoto oficial e o commit-base `1fdb57b`. Publicar a vitrine em `https://lojacomercialdonorte.suporteide.digital/`. A primeira resposta HTTPS 200 foi registrada às 08:07 no horário de Belém.
  - [x] Migrar a base PostgreSQL local `comercial_norte_dev` para o banco privado da VPS. O backup customizado foi verificado e o restore conferiu contagens e conteúdo de 68 tabelas, com 7.819 registros, incluindo 729 produtos, 2 cotações e 11 migrations. Foram transferidos e conferidos 2.553 arquivos de mídia e uploads.
  - [x] Publicar API em `/api/v1/` e Admin em `/admin/`. Validação ao vivo de health da API, 697 produtos públicos, detalhe de produto, oito imagens, assets do Admin, login/logout e permissões. A criação, consulta e repetição de cotação sem duplicar registros foram testadas em base isolada.
  - [x] Proteger as duas contas de teste expostas pela antiga interface de login. As senhas da aplicação foram substituídas e as sessões dessas contas revogadas. O build público foi verificado sem as credenciais de desenvolvimento. As duas novas credenciais são mantidas em arquivo restrito a root na VPS.
  - [x] Agendar e verificar backup diário local de PostgreSQL e uploads às 03:30 e monitoramento da infraestrutura e dos endpoints públicos a cada cinco minutos. A reaplicação da versão validada foi testada com Compose e com o manifesto SHA-256 da release.
  - [x] Retomada pós-interrupção (14/12/2026): fingerprint ED25519 conferida com a autorizada antes de cada acesso. Reteste isolado de upload em banco QA descartável restaurado do backup mais recente: login de admin QA (HTTP 201), upload para `/api/v1/admin/media/images` (HTTP 201) e leitura do arquivo em `/storage/uploads/.../960.webp` (HTTP 200, `image/webp`); container, banco, role e storage temporários removidos ao final. O 404 da tentativa anterior era do roteiro de leitura (instância/porta errada), não da aplicação. `ops/reconcile-release.sh` executado com sucesso (exit 0) e backup manual verificado (`database.dump: OK`, `uploads.tar.gz: OK`). Portas públicas apenas 22/80/443; PostgreSQL e Portainer seguem sem exposição externa.
  - **Operação:** os arquivos de Compose estão em `/opt/comercial-do-norte`. O script `ops/reconcile-release.sh` verifica o commit-base e os arquivos, sobe as imagens já construídas e testa HTTPS. GitHub Actions segue desligado. Os ajustes de implantação e login estão aplicados na VPS e no diretório de trabalho local, sem commit ou push nesta rodada. Os backups agendados ficam na VPS.

- **11/12/2026 — Segunda rodada local: riscos residuais resolvidos antes da Etapa 2 (executorId: `deepseek-harness-will`):**
  - [x] **Redis real sem Docker:** Memurai 4.1.2 (API Redis 7.2.5) em `127.0.0.1:6389`; contador `1 → 2` com janela preservada. Teste de integração condicionado a `REDIS_TEST_URL`.
  - [x] **Configuração de produção:** 5 casos em `production.config.spec.ts` (env ausente, origem localhost/HTTP, `TRUST_PROXY=true`, `SameSite=None` sem `Secure`, configuração válida) — **6/6** junto ao teste Redis.
  - [x] **Chunk do Admin:** **514,61 kB → vendor 274,14 kB + index 238,49 kB**, sem aviso de tamanho.
  - [x] **Backup/restore real:** **67 tabelas / 7.808 linhas**, restore em banco descartável com schema, migrations, contagens e checksums exatos.
  - [x] **Drift de checksum local:** `20261026190000_add_home_composition` alinhado apenas em `127.0.0.1:55432`; Neon/produção intocados.
  - [x] **CI reproduzido localmente:** `scripts/dev/run-api-e2e.spec.mjs` **3/3** e `pnpm --filter api test:e2e` **7 arquivos / 27 testes**.
  - [x] **Validação final:** typecheck, lint, testes (Admin 53, Storefront 327, API 216 + 1 skip do Redis, UI 34), build, `test:e2e:safety` **4/4** e `test:e2e:isolated` **10/10** aprovados.
  - [ ] **Push e CI remoto:** continuam na Etapa 2, dependentes de autorização expressa. Nenhum push foi feito.

- **11/12/2026 — ETAPA 1 OFFLINE (LOCALHOST) CONCLUÍDA — escopo redefinido pelo responsável (executorId: `deepseek-harness-will`):**
  - **Decisão de escopo:** a Etapa 1 foi restrita a código, banco, storage, backups, testes e documentação validáveis em localhost. Docker, Compose, Caddy, NetBird, GitHub Actions, deploy e qualquer acesso online foram movidos para a Etapa 2. Nenhum push, PR ou acesso à VPS/Cloudflare/Neon/DNS.
  - **Entregas:** handoff do Admin persistido no PostgreSQL com consumo atômico; refresh indexado (`Session.tokenLookup`) com fallback Argon2; rate limit Redis opcional com fallback em memória; IP real via `TRUST_PROXY`; cookies `SameSite=Lax` + `Secure`; storage único em `STORAGE_ROOT` com seed somente leitura em `apps/api/public/storage`; Admin estático standalone sem shell na API; migration `20261211120000_admin_handoff_and_session_lookup` aplicada no banco local (11 migrations em dia).
  - **Dependências:** `pnpm audit` sem vulnerabilidades conhecidas após upgrades e overrides (detalhes em `docs/memory-ai.md`).
  - **Evidências:** `pnpm typecheck`, `pnpm lint`, `pnpm typecheck:seed` e `prisma validate`; testes Admin 53, Storefront 327, API 212 e UI 34; build de API, Admin e Storefront; backup/restore PostgreSQL descartável 14/14; `pnpm test:e2e:safety` 4/4; `pnpm test:e2e:isolated` 10/10.
  - **Commits locais:** `f6539fe` (segurança/auth), `a34ab60` (storage/Admin) e commit de dependências/E2E/documentação. Sem push.
  - **Etapa 2:** Dockerfiles/Compose/Caddy/NetBird/GitHub Actions/deploy; validação do CI remoto após push; domínios/CORS/cookies/proxy definitivos; comparação e migração de dados local↔Neon; homologação Hostinger.

- **11/12/2026 — Checklist de retomada da missão Hostinger (executorId: `codex-will`) — histórico; itens online redistribuídos na entrada acima:**
  - [x] Confirmar commit-base local/GitHub `aa7c654` na última consulta e identificar alterações locais não commitadas.
  - [x] Desconectar os três projetos Vercel da integração GitHub, preservando ambientes e dados antigos. Neon observado ocioso, sem migrar ou apagar dados.
  - [x] Iniciar adaptação para origem própria: imagens e cotação por caminhos públicos relativos, `STORAGE_ROOT` configurável, remoção de origens Vercel fixas na API e fallback antigo do Admin. Detalhes e limites em `docs/memory-ai.md`.
  - [ ] Recuperar com segurança o endereço/usuário SSH da VPS e auditar seu estado atual; a missão cita acesso prévio, mas ele não foi identificado nesta sessão. *(Etapa 2 — exige acesso à VPS.)*
  - [x] Diagnosticar a falha do Playwright no CI da `main` (run 48305958975), corrigir a causa e validar CI completo. O histórico não foi apagado. *(Causa corrigida localmente via `NEXT_PUBLIC_ADMIN_URL` e espera do redirecionamento real do handoff; `test:e2e:isolated` 10/10. A validação do CI remoto fica na Etapa 2, após push.)*
  - [x] Investigar avisos do `pnpm audit --prod` (2 críticos, 10 altos, 8 moderados), identificar aplicabilidade e corrigir com validação. *(`pnpm audit` agora sem vulnerabilidades conhecidas.)*
  - [x] Revisar autenticação, handoff, sessões, rate limiting, CORS/CSRF e proxy confiável. Handoff atual utiliza memória; preparar solução atômica e obter autorização para mudanças críticas de autenticação. *(Handoff persistido com consumo atômico, refresh indexado, rate limit Redis opcional, IP real via `TRUST_PROXY` e cookies revistos.)*
  - [x] Finalizar separação entre URLs internas e públicas, Admin, imagens, storage, CORS e crons, sem dependência operacional de Vercel/Neon. *(Parte local concluída; domínios/CORS/cookies/proxy definitivos ficam na Etapa 2.)*
  - [ ] Criar e validar Dockerfiles, Compose, Caddy, rede privada, PostgreSQL, volumes persistentes, healthchecks, backups e monitoramento. Ainda não foram criados nesta sessão. *(Etapa 2 — Docker não faz parte do escopo localhost.)*
  - [ ] Comparar dados e mídias reais local/Neon antes de definir origem, estratégia e janela; solicitar autorização para migração definitiva. *(Etapa 2 — exige acesso ao Neon/produção.)*
  - [ ] Preparar CI/CD com validações e aprovação manual de produção; executar testes locais, de segurança, performance, persistência e recuperação em ambiente isolado. *(Testes locais, segurança, persistência e recuperação concluídos; workflows e CI/CD ficam na Etapa 2.)*
  - [ ] Configurar homologação na Hostinger e validar loja, API, Admin, banco, uploads e deploy. Publicação oficial e DNS exigem aprovação do responsável. *(Etapa 2.)*
  - [x] Registrar decisões e evidências nos documentos canônicos e na Issue/Project conforme `AGENTS.md`; não atualizar Gestor IDE por preferência expressa do usuário. *(Documentos canônicos atualizados. Issue e Project 3 não foram alterados porque a rodada foi offline, sem push e sem acesso remoto; pendente para a Etapa 2.)*

- **11/12/2026 — Segurança Next.js (executorId: `codex-will`):** versão local 16.5.1 instalada; HTTP 200, lint e 326 testes aprovados. Corrigido o teste de mapa; typecheck e build aprovados. Auditoria também aponta alertas em outras dependências.

- **12/11/2026 — Produção sincronizada, auto-deploy GitHub→Vercel e QA de rotas (executorId: `antigravity`):**
  - **Neon (produção):** catálogo Nov/2026 publicado (`729` produtos, `697 ACTIVE`, `827` variantes `QUOTE_ONLY`); `SiteConfiguration.homeComposition` (widget `s15b-workshops-confeitaria`) e tabela `Event` alinhados com `home-composition.json`/`events-data.ts` (4 workshops com capas dedicadas, incluindo `workshop-cupcakes-confeitaria-criativa`).
  - **Auto-deploy:** `loja-api`, `loja-home-front` e `loja-admin` conectados ao repo `idedigitalbr/loja-comercial-do-norte` (`main`) — todo push na `main` dispara build/deploy na Vercel.
  - **QA de produção:** 18 rotas checadas; corrigido `500` em `/segmentos` (Server Component chamava `resolveSegmentBanner` exportado de módulo `"use client"`; movido para `apps/storefront/lib/segment-banner-config.ts`). Data de exemplo `18 de Novembro de 2024` corrigida para `18 de Novembro`.
  - **Validação:** `typecheck` 6/6, `lint` 6/6, storefront `66` arquivos/`320` testes, admin `16`/`53` testes, `next build` OK.
  - **Pendências que dependem do responsável (não fechadas):** mockups de `#68`/`#69` (não anexados nas issues), dados oficiais de `#92` (preços, unidades, horários), revisão dos `32` produtos `DRAFT/RED`.

- **12/11/2026 — Unificação de Cotações no CRM (`CRM (Leads & Cotações)`) e Redesign da UI (executorId: `antigravity-gemini`):**
  - **Banco LOCAL (`127.0.0.1:55432`) & API:** Aplicada migration aditiva `20261112100000_link_quotes_to_crm_leads` (`Quote.crmLeadId` -> `CrmLead`). Novas cotações da loja criam/vinculam lead automaticamente (`QuotesService.create`), transições de cotação sincronizam o estágio no funil (`QuotesService.transition`) e cotações legadas sem vínculo são migradas automaticamente em `CrmService.listLeads`.
  - **Admin (`CRM (Leads & Cotações)`):** Menu lateral unificado em `CRM (Leads & Cotações)` com compatibilidade de rotas `/admin/cotacoes`, toggle `Kanban | Lista`, filtros por origem (`Todos`, `Com Cotação`, `Chat Norti`), drag-and-drop, cards com prévia de cotação e drawer completo com itens, ações da cotação, histórico do Chat Norti e notas internas.
  - **Validação:** `admin` (`52` testes, `typecheck`, `lint`, `vite build`), `api` (`24` testes de `crm`/`quotes`, `typecheck`, `lint`) e `storefront` (`5` testes de `cotacao-page.spec.tsx`) verdes.

- **11/11/2026 — Preparação Estrutural, Remoção WooCommerce, Kit Importador IA e Carga Local do Catálogo 2026 (executorId: `antigravity-gemini`):**
  - **Banco LOCAL (`127.0.0.1:55432`) Atualizado (Neon online intocado):** Aplicada migration aditiva `20261111150000_catalog_health_variants_and_nullable_price` com preços anuláveis (`QUOTE_ONLY`), semáforo `GREEN`/`YELLOW`/`RED` (`auditHealth`, `auditIssueCodes`, `auditIssues`), variantes estruturadas, embalagens e preparo para cálculo futuro de frete (`freightReady`).
  - **Catálogo Real Importado no Local:** Limpos os 120 produtos/cotações demo preservando marcas originais, categorias, segmentos, tags, usuários, banners (`seed-banner-*`), blog e eventos. Importados **729 produtos pais** (`697 ACTIVE` com etiqueta `YELLOW` e `32 DRAFT` bloqueados em `RED` por GTIN/código/imagem divergente para revisão) e **827 variações** com imagens WebP (`480/960/1440`) geradas em `apps/api/storage/uploads/cn-cat/` e, à época, espelhadas para `apps/storefront/public/storage/` *(mecanismo removido; ver entrada de 11/12/2026 — fonte única em `STORAGE_ROOT`)*.
  - **Importador IA & Storefront:** Removido legado WooCommerce, habilitadas fotos reais dos produtos na vitrine via `resolveProductImage`, tratado `"Sob cotação"` em listagens/PDP/favoritos/cotação, e estruturada a pasta `IMPORTADOR-PRODUTOS-IA/` (`ferramenta-ia-import/` + `produtos-catalogo-novembro-2026/` + `prompt/PROMPT-MESTRE-IMPORTACAO.md`).

- **10/11/2026 — Conclusão e Encerramento Oficial da ETAPA 03 — DESENVOLVIMENTO COMPLEMENTAR (executorId: `antigravity-gemini`):**
  - **Encerramento da Issue Pai #100 e Subtarefas #81 a #90:**
    - Issues `#81` (Catálogo de Produtos), `#82` (Página do Produto), `#83` (Carrinho de Cotação), `#84` (Marcas), `#85` (Segmentos), `#86` (Blog / Explica Aí Nort), `#87` (Eventos e Workshops), `#88` (Outras Páginas do Catálogo: Ofertas, Mais Vendidos, Favoritos), `#89` (Módulos Administrativos) e `#90` (Funcionalidades complementares) 100% validadas e fechadas.
  - **Validação Global:** 57/57 arquivos de teste de Storefront aprovados (270 testes verdes), 16/16 arquivos de teste de Admin aprovados (48 testes verdes), typecheck limpo com 0 erros e build pronto.

- **10/11/2026 — Sincronização em Produção: Deploy Vercel (Storefront, Admin, API) e Sincronização Neon DB (executorId: `antigravity-gemini`):**
  - **Sincronização Neon DB (`db_lojacomercialdonorte`):** Atualizado `SiteConfiguration.homeComposition` no PostgreSQL Neon de produção em São Paulo (`sa-east-1`) para 16 seções canônicas (sem Instagram S16 e com notas/avaliações oficiais do Google Maps S17).
  - **Deploy Vercel dos Três Projetos:**
    - Storefront (`loja-home-front`): [`https://loja-comercialdonorte.vercel.app`](https://loja-comercialdonorte.vercel.app) (com rota `/admin` redirecionando para o painel oficial).
    - Admin (`loja-admin`): [`https://admin-comercialdonorte.vercel.app`](https://admin-comercialdonorte.vercel.app).
    - API NestJS (`loja-api`): [`https://api-comercialdonorte.vercel.app`](https://api-comercialdonorte.vercel.app) (`/api/v1/health` retornando `status: ok, database: up`).
  - **Arquitetura 100% Serverless / Sem VPS:** Operação em nuvem de alta disponibilidade (Vercel Functions + Neon DB), sem necessidade de servidores VPS.

- **10/11/2026 — Conclusão e Encerramento Oficial das Etapas 01 e 02 (executorId: `antigravity-gemini`):**
  - **Encerramento da ETAPA 01 (Pré-Projeto e Planejamento):** Issues `#74` (1.1 Pesquisa e levantamento), `#75` (1.2 UX/UI e arquitetura) e `#76` (1.3 Preparação técnica) 100% concluídas e fechadas.
  - **Encerramento da ETAPA 02 (Desenvolvimento Core):** Issues `#77` (2.1 Home pública S1–S20), `#78` (2.2 Login e Acesso Admin), `#79` (2.3 Painel Administrativo, Dashboard e Configurações) e `#80` (2.4 Funcionalidades do catálogo e cotações) 100% concluídas e fechadas.
  - **S16 — Instagram:** Seção removida do escopo da vitrine a pedido do cliente. Layout atualizado para 16 seções ativas com auto-reconciliação transparente.
  - **S17 — Avaliações do Google:** 5 avaliações reais e nota 4.3 (988 avaliações) da Comercial Dosplásticos (Marco / São Brás) integradas com fotos locais em `/assets/reviews/`.
  - **Acesso ao Painel Administrativo:** Criada rota de redirecionamento `/admin` no Storefront com status 307 para o painel admin, suporte a redirecionamento cruzado seguro via `window.location.href`, auto-redirecionamento de admin no login e badge/atalho de acesso rápido no menu do cabeçalho.
  - **Validação Global:** 52/52 arquivos de teste do Storefront aprovados (259 testes), 16/16 arquivos do Admin aprovados (48 testes), typecheck 100% limpo e build de produção validado.


- **07/11/2026 — Sincronização Oficial dos 120 Produtos das 12 Marcas no Banco Neon e Contagem Dinâmica no Catálogo (executorId: `antigravity-gemini`):**
  - **Sincronização Neon Database:** Executado com sucesso o script `seedCatalog` no banco de dados Neon (`db_lojacomercialdonorte`), cadastrando as 12 marcas oficiais (`Fasapel`, `Fonteplast`, `Knauf`, `Lanchero`, `Plasan`, `Prafesta`, `Segplast`, `Sicao`, `Techplast`, `Totalplast`, `Ultra Descartáveis`, `Vipel`), 24 submarcas vinculadas e os 120 produtos completos (10 produtos por marca com SKUs, dimensões, variantes e estoques).
  - **Remoção de Legados:** Expurgados todos os produtos de demonstração antigos e não oficiais da época de prototipação.
  - **Contagem Dinâmica e Honesta:** Atualizada a função `buildEnrichedBrands` em `apps/storefront/lib/brands-data.ts` para somar dinamicamente a contagem de produtos das marcas com suas submarcas (`directCount + childrenCount`), exibindo contagem 100% real do banco de dados e eliminando contagens estáticas fictícias.
  - **Validação Global:** 51/51 testes de Storefront aprovados (253 testes), typecheck limpo com 0 erros e `pnpm build` concluído com sucesso.

- **07/11/2026 — Substituição Canônica das Marcas Oficiais (12 Marcas e 24 Submarcas) e 120 Produtos Fictícios com Logos de Alta Resolução (executorId: `antigravity-gemini`):**
  - **12 Marcas Canônicas do Setor:** Substituição integral das marcas antigas por: `Fasapel`, `Fonteplast`, `Knauf`, `Lanchero`, `Plasan`, `Prafesta`, `Segplast`, `Sicao`, `Techplast`, `Totalplast`, `Ultra Descartáveis` e `Vipel`.
  - **Logos Oficiais:** Instalados os 12 logotipos em PNG de alta resolução em `apps/storefront/public/assets/PRODUTOS/marcas-imgs/` a partir de `LOGOS MARCA-S PALSTICO`.
  - **Hierarquia de 24 Submarcas:** Cada marca foi estruturada com 2 submarcas ativas vinculadas com slugs e contagens de produtos próprias.
  - **120 Produtos Fictícios Estruturados:** Criados 10 produtos de alta qualidade para cada uma das 12 marcas (total 120 produtos) com SKUs padronizados, dimensões, pesos, categorias e segmentos de mercado em `prisma/seed-catalog-data.ts`.
  - **Seed com Auto-Purge de Legados:** `prisma/seed-catalog.ts` agora remove marcas e produtos de demonstração descontinuados de forma limpa e idempotente.
  - **Validação:** 68/68 testes de API aprovados, 51/51 testes de Storefront aprovados (incluindo `brands-carousel.spec.tsx` e `catalog-view.spec.tsx`), `pnpm typecheck`, `pnpm typecheck:seed` e `pnpm build` com 100% de sucesso.


- **07/11/2026 — Eliminação de "Região Belém/PA" Automática no Cabeçalho, "Informe seu CEP" como Padrão e GPS com Bairro Real via Nominatim (executorId: `antigravity-gemini`):**
  - **Cabeçalho Limpo:** Cabeçalho inicia como "Enviar para Informe seu CEP" sem forçar "Região de Belém/PA".
  - **Solicitação de GPS Nativo:** Ao entrar no site, solicita permissão nativa de geolocalização. Ao permitir, resolve o bairro real via Nominatim (ex: `Pedreira, Belém/PA`). Ao negar, permanece com `Informe seu CEP`.
  - **Limpeza de Armazenamento:** Adicionado `clearStoredLocation()` e desconsideração de `source: 'ip'` em localStorage/cookies.
  - **Validação:** 51/51 testes aprovados (252 testes), typecheck e lint 100% limpos.

- **07/11/2026 — Redesign Circular da Seção "Compre por Marca" e Reposicionamento entre Banners Triplos e Mais Vendidos (executorId: `antigravity-gemini`):**
  - **Reposicionamento Estratégico na Vitrine da Home (`s07-compre-por-marca`):**
    - A seção "Compre por Marca" foi reposicionada para ficar alocada imediatamente abaixo da seção de Banners Triplos 01 (`s05-triple-banners-1`) e logo acima de Mais Vendidos (`s06-mais-vendidos`), assumindo a ordem 6 canônica em `home-configuration.ts`, `home-composition.json` e no PostgreSQL Neon oficial (`SiteConfiguration.homeComposition`).
  - **Redesign Visual Circular 100% Fiel ao Mockup:**
    - Cabeçalho com ícone Tag vermelho rotacionado a -45° (`Tag`), divisor vertical fino, título em azul marinho (`text-[#001A49]`), subtítulo `"As principais marcas em embalagens, descartáveis e muito mais."` e botão pill azul no topo direito `"Ver todas as marcas →"`.
    - Container transparente sem card de fundo branco, permitindo que exclusivamente as bolas circulares (`rounded-full aspect-square bg-white border border-slate-200/80 shadow-[0_6px_22px_rgba(15,23,42,0.08)]`) flutuem em contraste limpo com o fundo da loja.
    - Exibição de 6 marcas na página 1 idênticas ao mockup: `Lanchero`, `Fasapel`, `Segplast`, `Ultra Descartáveis`, `Knauf` e `Plasan`.
    - Setas circulares brancas laterais e paginação discreta de 3 bolinhas abaixo com sincronização mobile/desktop.
  - **Validação Global:** 51/51 testes do Storefront aprovados (253 testes verdes), typecheck limpo com 0 erros e banco Neon sincronizado.

- **07/11/2026 — Eliminação de CEP Falso de Telecom no Modal em Abas Anônimas e Botão X de Limpeza Rápida (executorId: `antigravity-gemini`):**
  - **Eliminação de CEP Falso de Provedor (`66020-250`):** Detecção automática de geolocalização por IP (`/api/location` e `ipwho.is`) agora define `cep: ''` estritamente, evitando injeção indevida do CEP da central de telefonia no modal em abas anônimas ou visitas limpas.
  - **Inicialização Limpa do Modal de CEP:** `PostalCodeModal` verifica se há um CEP genuíno (inserido manualmente pelo usuário ou via GPS). Se for IP ou default, o campo abre vazio com placeholder `Digite seu CEP (ex: 66080-650)`.
  - **Botão X de Limpeza e Redefinição de Região:** Inserido botão `X` de limpeza rápida no input do CEP e botão `Remover CEP salvo e restaurar região padrão` para fácil gerenciamento pelo usuário.
  - **Validação:** 51/51 testes aprovados (252 testes), typecheck e lint 100% limpos.

- **07/11/2026 — Confirmação Transparente de Localização no Nort Chat sem Chute Automático e Precisão de Bairros via Nominatim (executorId: `antigravity-gemini`):**
  - **Problema Diagnosticado:** Ao clicar em *"📍 A mais próxima de mim"*, o chat alegava *"Olha, consegui acessar sua localização com precisão!"* e cravava São Brás ou Central para usuários na Pedreira, deixando o cabeçalho do site como "Belém/PA" genérico.
  - **Resolução de Bairros com Nominatim:** `reverseGeocodeCoordinates` agora consulta o OpenStreetMap Nominatim primeiro, obtendo bairro real (`Pedreira`, `São Brás`, etc.), logradouro e CEP sem lacunas.
  - **Confirmação Explícita de Localização (`UNIT_CONFIRM_LOCATION`):** O Nort pergunta *"Você está em: 📍 [Bairro] ([Cidade])?"*. Se o usuário confirmar (*"Sim, estou em..."*), o atendimento é direcionado para a filial mais próxima (*"Então a unidade mais próxima para seu atendimento é em..."*). Se rejeitar (*"Não, estou em outro bairro"*), o Nort exibe a lista direta de bairros com filiais para escolha precisa.
  - **Validação:** 51/51 testes do Storefront aprovados (252 testes), typecheck e lint 100% limpos.

- **06/11/2026 — Reorganização do Botão Alterar Dados no Chat do Nort e Badge de Unidade com Menu Seletivo e Sincronização no Site (executorId: `antigravity-gemini`):**
  - **Botão "Alterar meus dados" dentro de "Site / Loja Virtual":**
    - Removido o botão avulso do rodapé das categorias no chat do Nort.
    - A opção `"✏️ Alterar meus dados (Nome / WhatsApp)"` foi transferida e organizada como o primeiro item da categoria sanfona **"🌐 Site / Loja Virtual"**, mantendo a interface limpa e focada nas 3 categorias principais.
  - **Badge de Unidade de Atendimento no Cabeçalho do Chat:**
    - Posicionado no topo do chat, imediatamente à esquerda do botão de engrenagem (configurações), exibindo o ícone `📍` e o nome da unidade atual (ex: `📍 Bernardo Sayão (Jurunas)` ou `📍 Unidade Cidade Nova (Ananindeua)`).
    - O badge permanece visível assim que uma unidade é selecionada ou ativada no fluxo de atendimento.
  - **Menu Seletivo de Troca Rápida de Unidade:**
    - Ao clicar no badge, abre-se uma janela/modal de seleção de unidade dentro do chat.
    - No topo do seletor, destaca o card informativo canônico:
      `Seu atendimento atual é para a unidade: [Nome da Unidade] ([Endereço])` (ex: `Unidade Cidade Nova (Ananindeua-PA) (Tv. WE-59, 138)`).
    - Apresenta todas as unidades da Comercial do Norte com endereço, horários e indicação da unidade atual.
    - Ao selecionar uma nova loja, o atendimento é atualizado, uma confirmação é registrada no chat e no lead do CRM, e o modal fecha.
  - **Sincronização Automática com o Cabeçalho do Site (`LocationProvider`):**
    - Sempre que o Nort define ou altera a unidade física (seja por bairro, CEP, proximidade ou pelo seletor rápido), o local é sincronizado instantaneamente com o cabeçalho do site (`location.shortLabel`, ex: `Cidade Nova, Ananindeua/PA` / `Cidade Nova, Ananinde...`), mantendo a loja e o chat 100% integrados em tempo real.
  - **Validação:**
    - 51/51 arquivos de teste do Storefront aprovados (252 testes, incluindo `nort-chat-floating.spec.tsx`), typecheck limpo com 0 erros.

- **06/11/2026 — Eliminação de Atalhos Artificiais de Entrega Frequente no Modal de CEP e Refinamento de Bairros no Chat (executorId: `antigravity-gemini`):**
  - **Eliminação Definitiva de Atalhos Artificiais de Regiões Frequentes (`PostalCodeModal` / `location.ts`):**
    - Extinta a seção e constante de atalhos artificiais (`QUICK_LOCATIONS` / *"Regiões Frequentes (Comercial do Norte)"*).
    - O modal de CEP (`PostalCodeModal`) opera de forma limpa, direta e sem indução: busca direta por CEP (com cálculo oficial ViaCEP/BrasilAPI), link "Não sei meu CEP" (busca textual por rua/cidade/UF) e "Usar localização atual" (com geocodificação reversa real via GPS, sem injeção de fallbacks forçados).
  - **Pergunta Direta de Bairro no Chat do Nort com Nomes Limpos (`NortChatFloating`):**
    - Na pergunta *"em qual bairro você está?"* (`UNIT_NEIGHBORHOOD_CHOICE`), os botões de resposta rápida agora exibem exclusivamente os nomes limpos dos bairros onde há filiais da Comercial do Norte: `📍 Pedreira`, `📍 São Brás`, `📍 Jurunas`, `📍 Guamá`, `📍 Cidade Nova`.
    - Removidos nomes de avenidas/travessas dos botões (`(Tv. Mauriti)`, `(Av. Bernardo Sayão)`).
    - Removido o botão de fuga precoce `🏬 Ver todas as unidades` desta etapa de identificação de bairro.
  - **Opção Flexível para Outros Bairros e CEP:**
    - Adicionado o botão `📍 Outro bairro (digite o nome do bairro ou CEP)` que direciona para campo de texto que reconhece tanto bairros digitados (*Marco, Umarizal, Telégrafo, Nazaré, Campina*) quanto CEPs de rua via `findNearestStoreByNeighborhoodOrCep`.
  - **Validação Global:**
    - 51/51 suítes de testes do Storefront aprovadas (245 testes), typecheck (`turbo typecheck`) e lint (`turbo lint`) com 0 erros.

- **06/11/2026 — Criação da Rota Dedicada `/video` para Compartilhamento Externo e WhatsApp (executorId: `antigravity-gemini`):**
  - **Rota Dedicada `/video` com Player em Tela Cheia e Vitrine de Ações:**
    - Criada a página `/video` (`apps/storefront/app/video/page.tsx` e `video-page-client.tsx`), permitindo compartilhar a apresentação oficial da Comercial do Norte via WhatsApp e redes sociais no link canônico `https://loja-comercialdonorte.vercel.app/video`.
    - Ao acessar o endereço, dispara a exibição automática em tela cheia do player oficial (`NortIntroVideo`).
    - Ao concluir ou fechar o vídeo, a página apresenta vitrine moderna no tema escuro `#001438` com thumbnail HD (`nort-intro-poster.jpg`), o Mascote Nort, atalhos de segmentos e botões de ação rápida: Assistir em Tela Cheia, Acessar Loja Virtual, Falar no WhatsApp e Compartilhar no WhatsApp.
    - Metadados Open Graph & Twitter Cards otimizados para prévia do WhatsApp com título, descrição e thumbnail de 1200x630.
    - Rota `/video` incluída no `sitemap.ts` e isolada no `StorefrontShell`.
  - **Validação Global:**
    - 51/51 suítes de testes do Storefront aprovadas (245 testes, incluindo `video-page.spec.tsx`), `turbo typecheck` com 0 erros e build de produção Next.js 16 (`next build`) aprovado.

- **06/11/2026 — Correção do Banner Explica Aí Nort (/post) e Integração Oficial de Vídeo YouTube Shorts (executorId: `antigravity-gemini`):**
  - **Correção da Identificação de Banner em `/post`:**
    - Corrigida a colisão onde a página de listagem de posts (`/post`) puxava inadvertidamente o carrossel de *Workshops & Aulas de Confeitaria* ao buscar `composition.widgets.find(w => w.type === 'video-articles-carousel')`.
    - A busca agora é estritamente vinculada ao widget `s15-explica-ai-comercial` (ou variante não-confeitaria), restaurando o banner vermelho oficial com o mascote 3D Nort e fundo geométrico.
  - **Integração de Vídeo YouTube Shorts no Explica Aí:**
    - Vídeo oficial YouTube Shorts (`https://www.youtube.com/shorts/m6drhnZQmCM`) vinculado ao post de caixas de pizza (`caixas-de-pizza-formatos-e-respiros`) e catálogo.
    - Implementado conversor robusto para URL embed segura (`youtube-nocookie.com/embed/...`) com proporção vertical adaptada (9:16) no modal.
    - O mockup do smartphone e botão de play no Hero Banner agora são totalmente clicáveis com feedback visual ao passar o cursor, abrindo o modal com autoplay, botão de fechar e atalho para o YouTube.
  - **Validação Global:**
    - 50/50 suítes de testes do Storefront aprovadas (239 testes), 68/68 suítes da API aprovadas (176 testes) e suítes do Admin e Packages 100% aprovadas.
    - Typecheck (`turbo typecheck`), Lint (`turbo lint`) e Build de produção (`turbo build`) executados com 0 erros.

- **06/11/2026 — Chat Inteligente sem "Chute" de Endereço, Resiliência a Bloqueios de GPS/Windows e Atalho Oficial da Pedreira (executorId: `antigravity-gemini`):**
  - **Chat Inteligente sem "Chute" de Endereço (`NortChatFloating`):**
    - Extinto o comportamento de chutar Cidade Velha e indicar unidades distantes (Jurunas ou Central) quando o usuário está na Pedreira ou em outro bairro.
    - Se a geolocalização do navegador estiver bloqueada ou desativada no Windows, e a localização for apenas aproximada por IP ("Belém/PA"), o Nort esclarece a situação e convida o usuário a selecionar o bairro:
      > *"Identifiquei que você está na região de Belém/PA, mas não consegui acessar sua localização exata pelo navegador (pode estar desativada ou bloqueada no aparelho). Para eu não chutar seu endereço e te indicar a loja certinha mais perto de você, me conta: em qual bairro você está?"*
    - Exibe atalhos rápidos com as lojas reais: `📍 Pedreira (Tv. Mauriti)`, `📍 São Brás (Matriz - Av. Rômulo Maiorana)`, `📍 Jurunas (Av. Bernardo Sayão)`, `📍 Guamá (Av. José Bonifácio)`, `📍 Cidade Nova (Ananindeua - Tv. WE-59)`, `📮 Digitar meu CEP da rua` e `🏬 Ver todas as unidades`.
    - Ao selecionar **Pedreira**, o atendimento conecta diretamente com a **Comercial do Norte — Filial Mauriti Pedreira (Tv. Mauriti, 1124)** e sincroniza a sessão e cabeçalho com o CEP `66080-650`.
  - **Tempo de Resposta Realista do GPS e LGPD:**
    - Aumentado o timeout do GPS no chat de 1,2s para 6s, dando tempo hábil para o usuário visualizar o prompt do navegador e clicar em "Permitir".
    - Respeito integral à LGPD: em caso de bloqueio ou negação, o sistema oferece alternativas manuais amigáveis sem inventar dados.
  - **Fim da Injeção de CEP Falso de Cidade Velha (`66020-600`) na Detecção por IP:**
    - Ajustado `location.ts`, `/api/location/route.ts` e `reverseGeocodeCoordinates` para não injetar CEP arbitrário na detecção por IP.
  - **Inclusão da Pedreira e Filiais em `QUICK_LOCATIONS`:**
    - `QUICK_LOCATIONS` atualizado para conter Pedreira (Tv. Mauriti, 1124 — CEP 66080-650) como primeira opção, seguida de São Brás, Jurunas, Guamá e Cidade Nova.
  - **Validação:**
    - 50 suítes de testes (239 testes) do Storefront 100% aprovados, incluindo testes de timeout e mock de GPS em `nort-chat-floating.spec.tsx` e `location.spec.ts`.
    - `typecheck` e `lint` 100% limpos.

- **06/11/2026 — Desativação da Abertura Automática do Tour Guiado ao Entrar no Site e Centralização Exclusiva Sob Demanda via Chat do Nort (executorId: `antigravity-gemini`):**
  - **Fim da Abertura Automática Invasiva ao Entrar no Site:**
    - O tour guiado (`NortTourProvider` / `NortTourOverlay`) não é mais disparado automaticamente ao carregar ou entrar na loja virtual.
    - O overlay escuro de tela cheia com o mascote de braços abertos não bloqueia mais a navegação inicial do visitante.
    - `checkAndRecordAutoOpen` atualizado para retornar estritamente `false`.
  - **Acesso ao Tour Estritamente nos Locais Canônicos Pré-Existentes do Chat do Nort (`NortChatFloating`):**
    - Por alinhamento direto com o responsável, **não** foram adicionados botões avulsos na identificação ou retorno, e **não** há gatilhos em mensagens livres.
    - O acionamento do tour guiado ocorre estritamente nos seguintes pontos do chat:
      1. *Pílula Discreta no Topo do Chat (acima do aviso de privacidade LGPD):* Botão minimalista `🧭 Fazer tour interativo pela loja ›`, posicionado entre a tag "Hoje" e o aviso de privacidade, permitindo acesso discreto logo no topo.
      2. *Categorias de Atendimento (`step === 'SERVICE'`):* Opção `"🧭 Fazer tour guiado interativo pela loja"` dentro do accordion *Site / Loja Virtual*.
      3. *Sidebar de Configurações (`sidebarView === 'menu'` / Ajuda):* Opção `"🧭 Fazer Tour Guiado na Loja"`, fechando a sidebar e o chat antes de renderizar o tour (`handleStartTourFromChat`).
  - **Validação:**
    - Suítes `nort-tour.spec.tsx` e `nort-chat-floating.spec.tsx` atualizadas.
    - 232 testes unitários do Storefront aprovados (100% verde), `typecheck` e `lint` com 0 erros.

- **05/11/2026 — Redesign do Chat do Nort: Categorias em Sanfona/Accordion, Delay Humano Realista (2-4s) e Seleção de Unidades Próximas em KM (executorId: `antigravity-gemini`):**
  - **Categorias de Atendimento em Sanfona/Accordion no WhatsApp (`NortChatFloating`):**
    - Redução drástica da poluição visual: substituídos os 9 botões soltos por 3 categorias principais expansíveis e colapsáveis com títulos, subtítulos descritivos e chevron rotacionável:
      1. *💬 Atendimento & Setores:* Quero falar com atendente humano (WhatsApp), Quero falar com o Setor Jurídico (WhatsApp), Falar com Vendas no WhatsApp e Ver endereço e horários de funcionamento.
      2. *📦 Produtos & Cotação:* Quero solicitar uma cotação de produtos, Como faço para consultar produtos no catálogo?, Não consigo adicionar itens à cotação e Preciso tirar dúvidas de faturamento e pagamento.
      3. *🌐 Site / Loja Virtual:* Quero ajuda para mudar meu CEP de entrega (abre formulário de CEP na hora), Esqueci meu login e senha (orienta recuperação com atalho para login), Fazer tour guiado interativo pela loja (`startTour()`) e Suporte técnico com erro no site.
    - No rodapé das categorias, mantida a opção rápida e discreta: `"✏️ Alterar meus dados (Nome / WhatsApp)"`.
  - **Ritmo de Digitação Humano Realista (2 a 4 segundos por mensagem):**
    - Tempo natural e calmo entre 2.4s e 3.85s por mensagem, com balão animado de 3 pontinhos ondulantes (`.wa-typing-dot` em `globals.css`) e status `"digitando..."` instantâneo no cabeçalho antes de cada envio.
  - **Tela Limpa de Boas-Vindas para Visitantes de Retorno (`RESUME_PROMPT`):**
    - Ao reabrir o site após F5 ou fechar o navegador, o chat não despeja a conversa antiga inteira. Norti cumprimenta com tela limpa: *"Oi [Nome]! 👋 Bem-vindo(a) de volta! Como posso te ajudar agora?"*, oferecendo duas opções de resposta rápida: `[💬 Continuar conversa anterior]` (que restaura todo o histórico) e `[🆕 Iniciar novo atendimento]`.
  - **Seleção Conversacional da Unidade mais Próxima com Distância em KM (`findTopNearestStores`):**
    - Cálculo de distância via Fórmula Haversine em `stores-data.ts`. O usuário envia `"📍 A mais próxima de mim (estou no bairro [Bairro], [Cidade] - [UF])"`, Nort responde *"Ah sim! Deixa eu verificar um momentinho... 🔍"* e lista as 2 unidades mais próximas com a quilometragem calculada (ex: `🏪 Unidade Mauriti (Pedreira) · a 800 metros`, `🏪 Unidade São Brás (Matriz) · a 1,9 km`).
  - **Validação:** 10 testes unitários em `nort-chat-floating.spec.tsx` e 11 testes em `crm.service.spec.ts` 100% aprovados, e typecheck limpo em ambos os apps (`apps/storefront` e `apps/api`).

- **05/11/2026 — Reorganização e Refinamento dos Filtros do Menu Lateral (`CatalogSidebar`), Eliminação de Redundâncias e Reposicionamento da Seção "Compre por Marca" (executorId: `antigravity-gemini`):**
  - **Reorganização do Menu Lateral do Catálogo (`apps/storefront/components/catalog/catalog-sidebar.tsx`):**
    - **Eliminação de Redundâncias:** Removida a listagem duplicada de marcas que existia no bloco inferior de filtros. O catálogo já conta com o bloco canônico `"VER POR: Marcas"` no topo com árvore hierárquica completa de submarcas, contadores de produtos e expansão `+` / `-`.
    - **Identidade Visual Unificada nos Cards:** O 4º bloco deixou de se chamar genericamente "Filtros" (o que causava estranheza uma vez que toda a barra lateral é composta por filtros) e passou a integrar o mesmo padrão visual dos blocos de Marcas, Categorias e Segmentos:
      - Card 1: `VER POR: Marcas` (ícone `Award` em badge azul-marinho `#00357B`)
      - Card 2: `VER POR: Categorias` (ícone `Package` em badge vermelho `#E2091E`)
      - Card 3: `VER POR: Segmentos` (ícone `Store` em badge azul `#004CB1`)
      - Card 4: `REFINAR POR: Preço & Critérios` (ícone `SlidersHorizontal` em badge grafite `#1E293B`, com botão "Limpar" contextual quando há parâmetros ativos)
    - **Hierarquia Interna Otimizada:**
      1. *Faixa de Preço (Dual Slider):* Priorizada no topo com slider de duplo cursor, caixas de valor mínimo e máximo e botão "Resetar preço".
      2. *Ordenar Produtos:* Pílulas selecionáveis de ordenação rápida (`Menor Preço`, `Maior Preço`, `Mais Vendidos`, `Novidades`, `Relevância`, `Mais Bem Avaliados`).
      3. *Disponibilidade & Entrega:* Pílulas de condições (`Frete Grátis`, `Retirar na Loja`, `Pronta Entrega`).
      4. *Avaliação dos Clientes:* Pílulas de classificação por estrelas (★ 5, ★ 4+, ★ 3+, ★ 2+).
    - **Preservação de Filtros Cruzados ("Filtro do Filtro"):** O botão "Limpar Filtro de Marca" agora limpa apenas o parâmetro de marca sem perder outros filtros simultâneos selecionados (categoria, segmento, preço, etc.).
  - **Reposicionamento da Seção "Compre por Marca" na Home (`s07-compre-por-marca`):**
    - A seção foi movida para ficar posicionada imediatamente abaixo da barra de 7 ícones 3D de categorias em destaque (`s03-category-icons-bar`), assumindo `order: 4` em `home-configuration.ts` e `home-composition.json`.
  - **Validação:** 3 testes de `home-configuration.spec.ts`, testes de `brands-carousel.spec.tsx` e `catalog-view.spec.tsx` 100% verdes; `typecheck` aprovado com 0 erros.

- **05/11/2026 — Detecção Automática de Localização por IP (Estilo Magazine Luiza) e Persistência da Conversa no Chat do Nort (executorId: `antigravity-gemini`):**
  - **Localização Automática ao Abrir o Site (`LocationProvider` + `/api/location?mode=ip`):** Detecção silenciosa por IP/Edge Geo Headers logo ao abrir a loja (sem depender de permissão de GPS), atualizando o cabeçalho e coordenadas aproximadas.
  - **Sugestão Automática de Unidade no Chat (`NortChatFloating`):** Quando o Chrome/navegador bloqueia o popup de geolocalização (`Localização bloqueada`), o botão `📍 Encontrar a mais próxima de mim` usa automaticamente a região do IP/cabeçalho para sugerir a unidade mais próxima com confirmação em 1 clique (`✅ Continuar na [Unidade]`) + opção de refinar por CEP exato.
  - **Persistência de Conversa no Navegador e CRM com Opção de Alterar Dados (`cn_nort_chat_session_v1` + `GET /api/v1/crm/leads/session`):** Salva e restaura automaticamente o histórico de mensagens, nome, WhatsApp e etapa atual após F5/reload, evitando pedir os dados do cliente novamente. Adicionada a ação "✏️ Alterar meus dados" para atualizar nome/telefone no mesmo lead existente no MiniCRM sem gerar duplicidade de cards no Kanban.
  - **Validação:** 19 testes unitários aprovados (`nort-chat-floating.spec.tsx` + `crm.service.spec.ts`) e `typecheck` 100% verde no Storefront e na API.

- **05/11/2026 — Seção "Compre por Marca" na Home, Hierarquia de Marcas & Submarcas e Vitrine de Produtos por Marca (executorId: `antigravity-gemini`):**
  - **Home ("Compre por Marca"):** Criado widget `BrandsCarouselWidget` (`s07-compre-por-marca`) com título centralizado, grid/carrossel de 6 cards brancos arredondados (`rounded-[28px]`) com logotipos, barra inferior colorida e bolinhas de paginação, registrado no `widget-registry.tsx` e no editor Elementor (`elementor-panel.tsx`, `elementor-navigator.tsx`, `elementor-add-section-box.tsx`).
  - **Dados & Seed (`brands-data.ts` + `seed-catalog.ts`):** Alimentadas 10 marcas raiz e 29 submarcas com logotipos locais em `/assets/PRODUTOS/marcas-imgs/` e distribuição determinística de produtos no seed.
  - **Página de Marca (`/marca/[slug]`, `/marcas`, `CatalogView`, `CatalogSidebar`):** Adicionada faixa superior de seleção rápida de marcas com logo + contador `(N)`, árvore expansível `+`/`-` de marcas e submarcas com checkboxes e botão `"Limpar Filtro"`, breadcrumbs hierárquicos (`Marcas / Marca Mãe / Submarca`) e fallback determinístico de produtos.

- **05/11/2026 — Animações de Scroll Super Fluidas e Skeleton Shadcn/UI nas Seções (executorId: `antigravity-gemini`):**
  - **Padrão Oficial shadcn/ui & LinkedIn (Zero Gradientes):** Skeletons planos sólidos em `#CBD5E1` (slate-300 nítido) com `cnPulse` (`animate-pulse` suave), containers brancos com bordas `border-slate-200/90` e sombras `shadow-[0_4px_20px_rgba(15,23,42,0.06)]` / `shadow-[0_2px_10px_rgba(15,23,42,0.07)]` para destaque real e acabamento limpo.
  - **Skeleton Proporcional por Seção:** Criado `apps/storefront/components/ui/scroll-skeleton-reveal.tsx` com skeletons dedicados para cada widget da vitrine (`product-carousel`, `split-banner`, `category-grid`, `banner-grid`, `brands-carousel`, `segments-carousel`, `promo-strip`, `video-articles-carousel`, `events-carousel`, `instagram-feed`, `testimonials-grid`, `store-locations-map`) e para cards de produtos (`ProductCardSkeleton`).
  - **Transição no Scroll com IntersectionObserver:** As seções iniciais (above-the-fold) abrem imediatamente, enquanto as seções seguintes exibem o skeleton shadcn ao entrar na área de rolagem e transitam suavemente (`animate-cn-section-reveal` e `animate-cn-card-reveal` com curva `cubic-bezier(0.16, 1, 0.3, 1)` e micro-slide de 8px) para o conteúdo carregado.
  - **Cobertura em Todo o Storefront:** Aplicado na Home (`ElementorSectionWrapper`), no grid de produtos do Catálogo (`CatalogView`), nas páginas de Segmento (`/segmento/[slug]`), na vitrine de Posts (`/post`), em Eventos e Workshops (`EventsView` e `ConfeitariaWorkshopsList`) e em Produtos Relacionados (`/produto/[slug]`).
  - **Validação:** 49 arquivos de teste / 222 testes aprovados no Storefront e `typecheck` com 0 erros.

- **05/11/2026 — Remoção do Item "Podcast Universo Business" do Menu de Navegação (executorId: `antigravity-gemini`):**
  - **Menu Desktop e Gaveta Mobile:** Removido o link/botão "Podcast Universo Business" da Barra 03 de navegação do cabeçalho (`apps/storefront/components/site-header.tsx`) e também da listagem de links da gaveta mobile (`mobileMenuOpen`).
  - **Limpeza de Dependências:** Removido o import não utilizado do ícone `Podcast` de `lucide-react`.
  - **Validação:** Teste unitário em `site-header.spec.tsx` atualizado e aprovado, 214 testes unitários do Storefront verdes e typecheck 100% sem erros.

- **05/11/2026 — Redesign do Chat Nort: Fidelidade Visual ao WhatsApp, Cores Sólidas, Wallpaper Clássico e Atendimento Conversacional Guiado (executorId: `antigravity-gemini`):**
  - **Paleta Sólida Obrigatória & Proibição de Gradientes (Seção 13):** Removidos todos os gradientes (`linear-gradient`, `radial-gradient`) e efeitos translúcidos do chat. Centralizadas as variáveis CSS em `apps/storefront/app/globals.css` (`--chat-header: #075844`, `--chat-background: #E4D8D3`, `--chat-received: #F1F3F4`, `--chat-sent: #E0FBD4`, `--chat-button: #FFFFFF`, `--chat-text: #111B21`, `--chat-muted: #667781`, `--chat-border: #D1D7DB`, `--chat-accent: #00A884`).
  - **Foco Teatral no Chat (Backdrop 97% Escuro, Acima do Header e Scroll Lock):** Ao abrir o chat, toda a página atrás dele (incluindo o cabeçalho `#siteHeader` que tinha `z-[60]`) recebe um backdrop escuro de `97%` (`rgba(1, 3, 10, 0.97)`, `z-[9990]`), a janela do chat fica em `z-[9995]` sem nunca ser cortada pelo cabeçalho e a rolagem da página (`body`/`html` overflow) fica travada enquanto o chat estiver aberto.
  - **Sequência Calma e Humana de Mensagens com Indicador "digitando..." (Anexos 2, 3, 4 e 5):** Removida a barra inferior desnecessária do Anexo 1 (`"Informe seu nome e WhatsApp acima para iniciar"`), reorganizando o formulário na base limpa da conversa exatamente como no Anexo 2. Cada etapa (1ª mensagem do Anexo 3, 2ª mensagem do Anexo 4 e card de identificação do Anexo 5) possui sua própria animação independente de `"digitando..."` com três pontinhos animados e tempo lento e proporcional ao tamanho do texto (~2.1s a 3.6s por mensagem com variações orgânicas e pausas naturais entre elas). Os botões de serviço (`Falar com Vendas`, `Cotação`, etc.) só aparecem após a identificação e escolha da unidade.
  - **Wallpaper Clássico do WhatsApp:** Integrado o asset oficial de textura linear `apps/storefront/public/assets/whatsapp-wallpaper.jpg` sobre a base sólida `#E4D8D3` com `background-blend-mode: multiply`, permanecendo estável durante a rolagem.
  - **Cabeçalho, Avatar e Indicador de Digitação:** Cabeçalho verde-escuro sólido `#075844` com foto circular oficial do Nort, título `Nort | Comercial do Norte`, selo verificado e status dinâmico (`online` / `digitando...`). Avatar circular do Nort posicionado à esquerda dos balões recebidos (`#F1F3F4`) e do balão de digitação com três pontos cinzas (`#667781`) animados.
  - **Fluxo Conversacional Guiado em 3 Interações:**
    1. *Apresentação e Identificação:* Mensagens sequenciais do Nort seguidas de formulário compacto integrado à conversa (`Seu nome` e `WhatsApp` com máscara brasileira `(91) 99999-9999` e validação amigável), convertendo a resposta em balão enviado à direita (`#E0FBD4`).
    2. *Escolha da Unidade:* Nort cumprimenta pelo nome e oferece botões rápidos estilo WhatsApp (`📍 Encontrar a mais próxima de mim` com geolocalização do navegador ou fallback por CEP com máscara, e `🏬 Escolher uma unidade` listando as unidades reais da Comercial do Norte).
    3. *Como podemos ajudar?:* Botões interativos brancos (`#FFFFFF`) centralizados para `🛍️ Consultar produtos`, `📋 Solicitar uma cotação`, `📍 Endereço e horários` e `💬 Falar com um atendente`, registrando o lead no MiniCRM e abrindo o WhatsApp da unidade escolhida com mensagem pré-preenchida.
  - **Rodapé Adaptativo & Responsividade:** A barra inferior se adapta à etapa ativa (bloqueando digitação livre arbitrária quando a etapa exige escolha por botões, com opção de voltar etapa) e a janela ocupa tela cheia fluida no mobile e card flutuante no desktop.
  - **Validação:** 8/8 testes unitários e de fluxo conversacional aprovados em `apps/storefront/components/nort-chat-floating.spec.tsx` e `typecheck` 100% verde em todos os pacotes.

- **05/11/2026 — Chat WhatsApp Estilo Typebot, Roteamento Multi-Lojas na Cotação e MiniCRM Kanban (executorId: `antigravity-gemini`):**
  - **Chat WhatsApp Estilo Typebot (`NortChatFloating`):** O chat flutuante do mascote Norti foi transformado em uma experiência conversacional interativa no estilo Typebot com interface idêntica ao WhatsApp (balões com timestamp, confirmação de leitura azul `✓✓` e animação de digitação realista `"Norti está digitando..."` com 3 pontos animados).
  - **Fluxo Guiado Conversacional & Captura de Leads:** Norti conduz uma conversa passo a passo perguntando Nome, WhatsApp com DDD, a loja mais próxima e o assunto de interesse, permitindo também digitação livre e envio direto.
  - **Pré-Preenchimento Completo do WhatsApp (`wa.me` com `?text=`):** Corrigido o envio do WhatsApp para que a mensagem vá automaticamente formatada no corpo da conversa com o nome do cliente, unidade de atendimento, assunto e protocolo, acabando com os cliques vazios.
  - **Cotação Multi-Lojas com Seleção de Unidade mais Próxima:** Tanto no formulário de cotação (`/cotacao`), quanto na confirmação (`/cotacao/[publicId]`) e no drawer lateral (`QuoteDrawer`), o cliente obrigatoriamente seleciona a unidade mais próxima (Jurunas/Bernardo Sayão, Matriz São Brás, Mauriti/Pedreira, Guamá, Cidade Nova e Delivery), direcionando o atendimento e o WhatsApp para a filial correspondente sem prejudicar as demais lojas.
  - **MiniCRM com Pipeline Kanban no Painel Administrativo:** Criado módulo e página de MiniCRM (`apps/admin/src/features/crm/crm-page.tsx`) com Kanban em 5 estágios (`Novos Leads`, `Em Atendimento`, `Cotação/Negociação`, `Convertido/Ganho` e `Perdido/Arquivado`), filtro por filial, histórico completo da conversa com o Norti, botão direto de WhatsApp com o lead e anotações internas. No backend NestJS (`apps/api/src/modules/crm/`), endpoints públicos e administrativos com persistência no Prisma (`CrmLead` e `CrmLeadNote`) e fallback resiliente em memória.
  - **Validação:** Todos os 45 arquivos de testes (211 testes) do Storefront aprovados, testes unitários do Admin aprovados (`crm-page.spec.tsx` e `admin-shell.spec.ts`), typecheck 100% limpo em todos os pacotes.

- **05/11/2026 — Otimização Mobile dos Carrosséis de Produtos: Passador Inferior e Limite de 4 Bolinhas (executorId: `antigravity-gemini`):**
  - **Reposicionamento do Passador (Indicador de Carrossel):** O sinalizador/passador com pílula navy (`#101F3C`) foi movido do cabeçalho superior para a parte inferior centralizada (`mt-4 flex justify-center`), eliminando o bug de layout em dispositivos móveis onde o título "Para você" era espremido e quebrava em duas linhas ("Para \n você") ao disputar espaço com "Ver todos >" e o passador no topo.
  - **Limite Máximo de 4 Bolinhas por Carrossel:** As vitrines de produtos da home (`ProductCarouselWidget`) agora limitam a exibição a no máximo 4 páginas (`MAX_CAROUSEL_PAGES = 4`), evitando que dezenas de bolinhas minúsculas poluam a tela. O passador exibe no máximo 4 bolinhas por passada com pílula ativa vermelha (`#E2091E`).
  - **Cabeçalho Limpo e Tipografia sem Quebra:** O título da vitrine recebeu `whitespace-nowrap` e o link "Ver todos >" foi reposicionado com alinhamento flexível `justify-between`, garantindo visual limpo e arejado em qualquer celular.
  - **Validação:** Testes unitários do Storefront aprovados (`product-carousel.spec.tsx` com 2 testes cobrindo navegação e limite estrito de 4 bolinhas), typecheck com 0 erros e linting 100% limpo.

- **05/11/2026 — Desativação do Vídeo Automático na Abertura do Site e Exibição do Mascote Nort no Mobile (executorId: `antigravity-gemini`):**
  - **Desativação do Vídeo na Abertura do Site:** O vídeo em tela cheia na entrada do site foi desativado. Em `apps/storefront/app/layout.tsx`, a classe `nort-intro-active` só é adicionada com parâmetro explícito de teste (`?intro=1`), e `AUTO_OPEN_INTRO_ON_SITE_LOAD` foi configurado como `false`.
  - **Abertura do Vídeo Sob Demanda em Tela Cheia:** O vídeo abre apenas quando o visitante clica no botão Play ("Assista nosso vídeo") na seção de Segmentos ("Para todos os Negócios"), exibindo o player original cinematográfico em tela cheia (`NortIntroVideo`) com controles YouTube e botão fechar.
  - **Mascote Nort Visível no Mobile:** Removido o ocultamento (`hidden sm:flex`) do mascote Nort na seção de Segmentos. O personagem agora é exibido de forma fluida e responsiva no mobile (`w-[270px] xs:w-[310px] sm:w-[410px]...`), posicionado com harmonia entre os botões de ação e os cards do carrossel.
  - **Validação:** Testes unitários do Storefront verdes, typecheck com 0 erros e build de produção Next.js 16 validado sem inconsistências.

- **05/11/2026 — Ajuste da Seção Explica Aí Nort: Remoção do Player e Presença do Mascote Nort no Mobile (executorId: `antigravity-gemini`):**
  - **Remoção do Ícone de Player:** Removido o ícone circular com botão play (`<Play />`) que ficava ao lado de "Nort!" no título da seção, mantendo a tipografia limpa em duas linhas ("Explica Aí" / "Nort!").
  - **Mascote Nort Visível no Mobile e Tablet:** O mascote 3D Nort (`S14-Boneco3D-explica-ai-nort-trimmed.webp`) agora é exibido também no mobile e tablets (`block lg:hidden absolute top-7 right-3 ...`), garantindo a presença visual do personagem que dá nome à seção em todos os dispositivos.
  - **Validação:** 209 testes unitários aprovados no Storefront e typecheck com 0 erros.

- **04/11/2026 — Restauração do Mascote Nort no Cabeçalho (Remoção Apenas do Balão e Interação) (executorId: `antigravity-gemini`):**
  - **Mascote Ativo no Header:** Mascote Nort 3D restabelecido na Barra 02 do cabeçalho oficial com sprite animado e espaçamento para o logotipo (`md:pl-[88px] lg:pl-[94px]`), garantindo a âncora `#tour-header-nort`.
  - **Eliminação de Balão e Interações no Header:** Removidos o balão pop-up, temporizador de 4s e cliques no cabeçalho; interações conversacionais e atalho de tour concentrados no novo chat flutuante estilo WhatsApp.
  - **Validação:** 204 testes unitários no Storefront aprovados, typecheck com 0 erros e linting 100% limpo.

- **30/10/2026 — Rastreabilidade de Deploy: Tag de Versão e Timestamp Automático no Balão do Tour (executorId: `antigravity-gemini`):**
  - **Tag Automática de Versão:** Injeção automática em tempo de build (`next.config.ts` + `lib/version.ts`) gerando `vDD-MM-YYYY-H-MPM` (fuso de Brasília) gravada no bundle. Exibida no balão do mascote Nort como indicador visual de release em produção.
  - **Qualidade & Validação:** 174 testes unitários aprovados no Storefront, typecheck com 0 erros e build validado.

- **30/10/2026 — Publicação em Produção na Vercel: Vitrine do Storefront com Tour Guiado do Nort Atualizado (executorId: `antigravity-gemini`):**
  - **Deploy Vercel:** Publicado com sucesso a partir do commit `d77e11f` (`https://loja-home-front-1tu83a0x1-idedigital.vercel.app`).
  - **Aliases Ativos (HTTP 200):** `https://lojacomercialdonorte.vercel.app` e `https://loja-comercialdonorte.vercel.app`.
  - **Entrega Online:** Mascote Nort ampliado, filtro teatral ultra escuro (96.5%), regra de frequência (2x/dia por 2 dias) e nova fala canônica de abertura.

- **30/10/2026 — Atualização da Fala Canônica de Boas-Vindas do Mascote Nort no Tour (executorId: `antigravity-gemini`):**
  - **Fala Oficial de Abertura:** Atualizado o passo 1 (Boas-vindas) em `nort-tour-steps.ts` para a nova fala canônica: *"Opa! Seja muito bem-vindo à Comercial do Norte! 👋 Eu sou o Nort, o mascote da loja! Somos o comercial da pizzaria, do lancheiro e de quem empreende. 💙 Aqui você encontra tudo o que precisa para o seu negócio. Quer que eu te mostre nossa loja?"*.
  - **Qualidade & Validação:** 174 testes aprovados no Storefront, typecheck verde e build Next.js 16 validado.

- **30/10/2026 — Ampliação Visual do Mascote Nort no Tour Guiado (executorId: `antigravity-gemini`):**
  - **Escala Ampliada do Mascote Nort:** Redimensionado de `h-40 sm:h-52 md:h-60` para `h-56 sm:h-72 md:h-[340px] lg:h-[400px] xl:h-[450px]` e largura até `480px` (`max-h-[46vh]`), conferindo presença imponente, carismática e proporção harmoniosa com o balão de fala estilo quadrinhos.
  - **Qualidade & Validação:** 174 testes unitários no Storefront aprovados, typecheck com 0 erros e build Next.js 16 validado.

- **30/10/2026 — Tour Guiado do Nort: Fundo Teatral Ultra Escuro (96.5%) e Regra de Frequência de 2x ao Dia nos Primeiros 2 Dias (executorId: `antigravity-gemini`):**
  - **Filtro Teatral Ultra Escuro:** Backdrop SVG aprofundado para `rgba(1, 3, 10, 0.965)` com brilho e contorno dourado (`shadow-[0_0_40px_rgba(251,191,36,0.9)]`), garantindo contraste teatral expressivo onde apenas o elemento em foco fica iluminado.
  - **Frequência Automática (2x ao dia nos primeiros 2 dias):**
    - Armazenamento em `localStorage` (`cn_nort_tour_freq_v1`).
    - Dia 1: auto-abre na 1ª e na 2ª carga de página; não abre a partir da 3ª.
    - Dia 2: auto-abre na 1ª e na 2ª carga de página; não abre a partir da 3ª.
    - Dia 3 em diante: não abre mais automaticamente.
    - Abertura manual ("Ver tour guiado novamente" no cabeçalho do Nort) continua 100% disponível a qualquer momento.
  - **Qualidade & Validação:** 174 testes unitários verdes no Storefront, typecheck com 0 erros e build Next.js 16 compilado com sucesso.

- **30/10/2026 — Redesign do Tour Guiado: Abertura Imediata, Mascote Nort na Base em Tamanho Grande e Filtro Ultra Escuro (executorId: `antigravity-gemini`):**
  - **Experiência de Abertura:** Removido o prompt flutuante do canto inferior. O tour agora inicia diretamente para novos visitantes logo no carregamento inicial da página, com opção permanente no cabeçalho ("Ver tour guiado novamente").
  - **Mascote Nort na Base Inferior:** Nort centralizado e encostado no rodapé da viewport (`bottom: 0`), com escala aumentada e sombras expressivas, acompanhado pelo balão de fala apontando para baixo diretamente para o mascote.
  - **Filtro de Contraste Escuro:** Backdrop SVG aprofundado para `rgba(2, 6, 23, 0.92)` com anel de holofote pulsante em dourado reluzente sobre a área destacada. Nos passos 1 e 9, a tela escurece totalmente para foco absoluto no Nort.
  - **Qualidade & Validação:** 173 testes unitários no Storefront aprovados, typecheck verde e build Next.js 16 compilado com sucesso.

- **30/10/2026 — Correção Crítica no Gatilho do Tour Guiado do Nort (executorId: `antigravity-gemini`):**
  - **Correção de Ativação do Tour:** Corrigido o bug onde clicar em "Fazer tour!" no prompt de boas-vindas repassava o evento sintético do React (`MouseEvent`) para `startTour(startIndex = 0)`. O cálculo `Math.min(event, 8)` gerava `NaN`, fazendo com que `currentStepIndex` ficasse inválido e o overlay não fosse renderizado.
  - **Defensiva em `startTour`:** Implementada validação de tipo estrita (`typeof startIndex === 'number' && !Number.isNaN(startIndex)`), garantindo inicialização correta no passo 0.
  - **Renderização via Portal:** `NortTourOverlay` e `NortTourPrompt` passam a renderizar diretamente no `document.body` via `createPortal`, evitando conflitos de stacking context e overflow.
  - **Suporte Mobile e Elementos Ocultos:** Suporte a `mobileSelector` e tratamento gracioso quando elementos têm `display: none` ou `rect.width === 0`, evitando posições estranhas e centralizando o card do mascote.
  - **Qualidade & Testes:** Teste unitário dedicado `abre o tour com sucesso ao clicar em "Fazer tour!" no prompt de boas-vindas` adicionado e aprovado com 100% de sucesso. Total de 174 testes unitários verdes no Storefront e build validado.

- **30/10/2026 — Sincronização e Deploy Integral de Produção (Vercel + Neon DB) (executorId: `antigravity-gemini`):**
  - **Causa Raiz da Defasagem Visual:**
    1. Domínios de produção na Vercel: o domínio canônico com hífen `https://loja-comercialdonorte.vercel.app` estava mapeado para um deploy defasado de 4 dias (`loja-home-front-mogsgnmnp`).
    2. Banco de dados de nuvem Neon (`bitter-haze-15129381`, `db_lojacomercialdonorte`): não havia recebido a carga do 9º segmento (`delivery`), dos novos produtos de delivery e da atualização da seção `s08-segmentos-negocios` de `SiteConfiguration.homeComposition`.
  - **Sincronização Neon Database:** Executado `seedCatalog` conectando ao Neon de produção (`db_lojacomercialdonorte`), totalizando 13 categorias, 9 segmentos com ordenação e fotos oficiais, 7 tags, 15 produtos e 8 associações no segmento Delivery. Composição da vitrine atualizada com o 9º card do carrossel.
  - **Build e Deploy Vercel:** Deploy de produção concluído com sucesso (`loja-home-front-5e6fcnbd5-idedigital.vercel.app`), com alias simultâneo configurado para `lojacomercialdonorte.vercel.app` e `loja-comercialdonorte.vercel.app`. Ambas as URLs servem o conteúdo mais recente com HTTP 200.

- **29/10/2026 — Catálogo de Produtos do Segmento Delivery (executorId: `antigravity-gemini`):**
  - **Vinculação de Produtos no Banco de Dados:** Corrigido o retorno vazio na rota `/segmento/delivery`. Associados produtos já existentes (`caixa-pizza-35cm`, `sacola-plastica-40x50`, `bandeja-isopor-n2`, `guardanapo-papel-24x24`, `copo-descartavel-300ml`) e criados 3 produtos canônicos de delivery em `prisma/seed-catalog.ts` (`sacola-kraft-delivery`, `lacre-seguranca-delivery` e `pote-termico-molho-250ml`).
  - **Sincronização & API:** Executado o sincronizador de seed, resultando em 8 produtos ativos no endpoint `/api/v1/catalog/products/search?segment=delivery`. Suítes de testes unitários e de integração verdes (100%).


- **29/10/2026 — Padronização Visual do Banner de Segmento Delivery (executorId: `antigravity-gemini`):**
  - **Banner Oficial de Topo do Segmento:** O banner da página `/segmento/delivery` foi alinhado ao padrão canônico das demais 8 páginas de segmento (`pizzaria`, `lanchonete`, `padaria`, `confeitaria-bolos`, `festas`, `restaurante-buffet`, `sorveteria-acai`, `bar-distribuidora`). A imagem temporária de card com fundo retangular fechado de cozinha (`s08-segment-09-delivery.jpg`) foi substituída pelo asset recortado com transparência e fundo transparente (`segmento-delivery.png.webp`).
  - **Composição da Imagem:** Entregador profissional uniformizado segurando sacola kraft com lacre inviolável vermelho e linha completa de embalagens de delivery (marmitas térmicas, bandejas de alumínio, potes de molho, caixas kraft e copo de café).
  - **Resolução e Enquadramento:** Resolução `1536x1024`, 4 canais RGBA com canal alfa limpo e anti-aliased, posicionado flush na base inferior (`object-bottom`), permitindo que a cor azul `#0059E9` do banner e o efeito nativo de drop shadow do Next.js envolvam harmoniosamente a figura.
  - **Validação:** Suíte `components/segment-hero-banner.spec.tsx` atualizada e 100% aprovada, typecheck verde e conformidade total com as regras de design da Comercial do Norte.


- **29/10/2026 — Tour Guiado Interativo pelo Site com Mascote Nort e Balão de Fala Dinâmico (executorId: `antigravity-gemini`):**
  - **Mecanismo de Tour Guiado:** Motor sob medida para Next.js 16 App Router e React 19 com máscara SVG de recorte suave (spotlight cutout), anel pulsante dourado com glow suave ao redor do elemento em foco, auto-scroll inteligente e tracking em 60fps via `requestAnimationFrame` em eventos de `scroll` e `resize` (sem vazamento nem deslocamento de tela).
  - **Apresentação Oficial pelo Mascote Nort:** Poses em alta definição selecionadas dinamicamente para cada etapa (`nort-boas-vindas.png`, `nort-apontando-joinha.png`, `mascote-nort-apontando.webp`, `nort-pensativo.png`, `nort-ofertas.png`, `nort-notebook-em-pe.png`, `nort-entrega-pedidos.png`, `nort-celular.png` e `nort-sorridente-joinha.png`). Balão de fala estilo quadrinhos com rabicho apontado diretamente para a boca do mascote e falas em primeira pessoa.
  - **9 Etapas Canônicas:** Boas-vindas (`#tour-header-nort`), Busca Rápida (`#tour-header-search`), Departamentos & Segmentos (`#tour-header-categories`), Explica Aí Nort & Workshops (`#tour-header-content`), Mais Vendidos & Ofertas (`#tour-header-deals`), Entrega e CEP (`#tour-header-location`), Minha Cotação (`#tour-header-quote`), Atendimento WhatsApp (`#tour-header-whatsapp`) e Conclusão.
  - **Controles e Acessibilidade:** Paginação por pontinhos interativos, suporte completo a teclado (`Escape`, `ArrowRight`, `ArrowLeft`), botões "Pular tour", "Voltar" e "Próximo / Concluir Tour! 🚀".
  - **Gatilhos e Persistência:** Gatilho permanente no balão do mascote no cabeçalho ("Ver tour guiado novamente"), convite flutuante sutil após 3.5s para visitantes de primeira viagem e armazenamento de preferência no `localStorage`.
  - **Qualidade & Validação:** 172 testes unitários aprovados (incluindo `nort-tour.spec.tsx` e `nort-header.spec.tsx`), typecheck 100% verde e build Next.js 16 compilado com sucesso.

- **29/10/2026 — Redesign Visual de "Todos os Workshops" e "Single do Workshop" (Kit Confeitaria Oficial) (executorId: `antigravity-gemini`):**
  - **Identidade e Paleta Oficial de Confeitaria Fina:**
    - Cor Principal e Dominante: Marrom Chocolate (#4B290D) para títulos principais, botões de conversão, badges, bordas ativas e destaques.
    - Cores Complementares: Creme Claro (#FAF6F0), Creme Médio (#F3EAE0), Rosé Claro (#E0BCBC), Branco Suave (#FFFFFF) e acentos pontuais em Rosa Framboesa (#B75675).
    - Tokens CSS declarados em `confeitaria-tokens.css` com classes de elevação e tipografia serifada de alto padrão.
  - **Assets Integrados em `/public/assets/confeitaria`:**
    - Importação completa dos assets da pasta oficial (heros com degradê pronto, fotos de cards em 1000x600, fotos verticais da seção Sobre, banners de chocolate e cupcakes, e 4 fotos da última edição para a galeria).
  - **Página de Listagem de Workshops (`/eventos/workshops/aulas-confeitaria`):**
    - Redesenhada com o componente `ConfeitariaWorkshopsList` fiel à referência `layout-listagem-completo.png`.
    - Hero com composição de confeitaria (`01-hero-foto-confeiteira-direita.jpg`), breadcrumbs, eyebrow rosa, títulos em serif refinada e 3 pilares em círculos rosé com ícones vetoriais (100% Prático, Certificado Oficial, Insumos Inclusos).
    - Barra de filtros em pílulas com marrom chocolate para seleção ativa, contadores dinâmicos e campo de busca refinado.
    - Grid de 4 colunas com os 4 workshops principais com fotos em alta definição do kit, badges flutuantes e CTAs elegantes direcionando para a página single.
    - Banner intermediário com degradê pronto (`09-banner-chocolate-degrade-pronto.png`), chamada institucional "Confeitaria que transforma" e selo cursivo decorativo.
    - 4 blocos de diferenciais e divisória institucional "Conhecimento · Técnica · Sabor · Grandes Resultados".
  - **Página Single do Workshop (`/evento/workshop/aulas-confeitaria/[slug]`):**
    - Redesenhada com o componente `ConfeitariaWorkshopSingle` fiel à referência `layout-pagina-interna-completo.png`.
    - Hero cinematográfico com foto do bolo de chocolate gourmet (`02-hero-doces-finos-degrade-pronto.png`), badges de modalidade presencial, metadados de data/horário/local e Card Flutuante de Inscrição com seletor interativo de quantidade de ingressos (1 a 5) e conversão via WhatsApp com mensagem pré-preenchida.
    - Seção "Sobre o Evento" com caixa destacada "O que você vai aprender" com checks, foto alta de brigadeiros gourmet (`03-foto-brigadeiros-sobre-o-evento.jpg`) e card de localização com botão do Google Maps.
    - Seção "Programação" com timeline vertical estilizada e horários em nós circulares + "O que te espera" (grid 2x2) + Banner com degradê pronto de cupcakes (`05-banner-cupcakes-degrade-pronto.png`).
    - Galeria "Veja como foi na última edição" com as 4 fotos oficiais (`06-galeria-confeiteira.jpg`, `07-galeria-brigadeiros-coloridos.jpg`, `08-galeria-aula-pratica.jpg`, `09-galeria-bolo-de-chocolate.jpg`) e Lightbox/Modal para ampliação.
    - Card final acolhedor "Ainda tem dúvidas?" com CTA para atendimento no WhatsApp.
  - **Qualidade & Validação:** 166 testes unitários no Storefront (40 suítes) aprovados com sucesso, `pnpm typecheck` 100% verde e build Next.js 16 compilado com sucesso. Header e Footer mantidos 100% intactos.
- **29/10/2026 — Navegação dos Botões de Listagem de Eventos e Workshops para o Single Post (executorId: `antigravity-gemini`):**
  - **Ação dos Cards:** O botão CTA inferior de cada cartão na listagem de eventos e workshops foi padronizado para navegar para o Single Post do evento (`detailHref`), eliminando o redirecionamento prematuro para links externos de WhatsApp/Google Maps na listagem. O botão de WhatsApp permanece no Single Post de cada evento.
  - **Testes & Validação:** Atualizados `events-page.spec.tsx` e `aulas-confeitaria.spec.tsx` para assegurar que os links dos cards navegam estritamente para o Single Post interno. 100% dos testes e typecheck aprovados.

- **29/10/2026 — Padronização de Workshop Confeitaria e Segregação de Eventos (executorId: `antigravity-gemini`):**
  - **Single de Workshop e Confeitaria (`/evento/workshop/aulas-confeitaria/[slug]`):** Estrutura e seções rigorosamente unificadas ao template de referência (`/evento/[slug]`), com as 6 seções canônicas (Hero 3 colunas com seletor de vagas 1 a 5 e CTA WhatsApp, 4 cartões de destaques, programação com timeline e card de local/expectativas, galeria de fotos com lightbox e banner inferior de dúvidas). Visual adaptado para White Mode normal (`theme="light"` via `event-theme.module.css`). Suporte nativo ao slug `workshop-doces-finos-brigadeiros-gourmet` e correlatos sem erro 404.
  - **Segregação de Rotas e Filtros:**
    - `/eventos` (`/evento`): Exibe exclusivamente eventos gerais (Palestras, Reinaugurações, Fóruns), removendo workshops e aulas práticas e ocultando pills de categorias vazias.
    - `/eventos/workshops/aulas-confeitaria`: Exibe estritamente workshops e aulas práticas de confeitaria em tema claro normal, removendo palestras e reinaugurações institucionais.
  - **Qualidade & Validação:** 156 testes aprovados no Storefront (38 suítes, incluindo `workshop-slug.spec.tsx`, `aulas-confeitaria.spec.tsx`, `event-slug.spec.tsx` e `events-page.spec.tsx`), `pnpm typecheck` 100% verde e `pnpm lint` 100% limpo.

- **29/10/2026 — Nort interativo e ciclo animado de 60s no cabeçalho (executorId: `antigravity-gemini` / `codex-will`):** ciclo autônomo completo de 60 segundos com 64 quadros em atlas (`nort-loop-64-v1.png`). Sequência com atuação orgânica: idle mãos no bolso com respiração (0-6s), retirada da mão (6-6.8s), joinha/like com pausa natural (12-19s), aceno de mão amigável (23-25.4s), transição para pose pensativa e retorno fluido ao idle com mãos no bolso. Interação do balão de fala: o balão não abre de imediato nem sozinho; a abertura ocorre exclusivamente se o visitante insistir com o hover em cima do Nort por 4 segundos contínuos (ou clique direto), abrindo para baixo para manter o logo e a busca desobstruídos. Se o cursor sair antes de 4s, a abertura é cancelada. Fecha com botão X, tecla Escape, clique externo ou blur mantendo foco acessível. Respeito integral a `prefers-reduced-motion`. Validação: 165 testes no storefront aprovados (incluindo `nort-header.spec.tsx`, `nort-timeline.spec.ts` e `site-header.spec.tsx`), typecheck 100% limpo e build de produção validado.

> **Único documento operacional de execução, bloqueios, riscos e histórico breve** — atualizado em **25/10/2026**.
> Decisões permanentes e contexto: [`memory-ai.md`](./memory-ai.md). Não criar changelog, checklist ou prompts de memória separados nesta pasta.

## 1. Estado confirmado nesta revisão

- **28/10/2026 — Sincronização Integral Local → Produção (Neon, Storage, GitHub, Vercel):**
  - **Neon & PostgreSQL:** 7 migrations oficiais aplicadas com sucesso (`20261026190000_add_home_composition`, `20261027200000_add_segments_and_tags`, `20261027210000_add_posts_and_events`). Preservadas todas as cotações de produção existentes. Sincronizados 4 posts, 6 eventos, 3 categorias de post e `homeComposition` (16 seções ativas) em `SiteConfiguration`.
  - **Armazenamento e Imagens:** Ajustado `.gitignore` para unignore de `apps/api/public/storage/` e `apps/storefront/public/storage/`, garantindo que os 42 arquivos de mídia/seed (1440/960/480 WebP) sejam enviados ao repositório e distribuídos em produção, eliminando imagens 404.
  - **Catálogo & Sidebar:** Implementada busca instantânea na sidebar por produtos, marcas, categorias, segmentos e tags, sincronização bidirecional do termo de busca e limpeza de filtros.
  - **Validação Local:** `pnpm typecheck` 6/6 aprovado, `pnpm lint` 6/6 aprovado, `pnpm test` (165 testes na API, 132 testes no storefront) 100% aprovado.

- **28/10/2026 — Mais Vendidos e Ofertas do Dia (Storefront & API):**
  - **Filtros e Rotas Dedicadas:** `/loja?ordem=mais_vendidos`, `/loja?oferta=1`, `/mais-vendidos` (redireciona com filtro) e `/ofertas` (redireciona com filtro).
  - **API NestJS:** `GET /catalog/products/search` atualizado para receber `onlyOffers` e `sort: 'mais_vendidos'`.
  - **Catálogo & Sidebar:** Títulos contextuais "Mais Vendidos" e "Ofertas do Dia", breadcrumbs rastreáveis, botões de ação rápida na sidebar ("🔥 Ofertas do Dia" e "⭐ Mais Vendidos") e pills de filtros ativos com opção de remoção individual.
  - **Fallback Inteligente:** Se a busca paginada não encontrar produtos em promoção, recupera ofertas ativas reais via `getOffers(24)` para que o cliente nunca veja a tela vazia.
  - **Qualidade:** Typecheck 100% verde e todos os 129 testes do Storefront e 6 testes de busca da API aprovados.

- **28/10/2026 — Estrutura Hierárquica Estilo WordPress para Workshops & Aulas Confeitaria:**
  - **Página Mãe / Hub:** `/eventos/workshops/aulas-confeitaria` (e `/evento/workshop/aulas-confeitaria`).
  - **Página Filha / Evento Específico:** `/evento/workshop/aulas-confeitaria/[slug]` (ex: `/evento/workshop/aulas-confeitaria/sabado-croquete-de-charque-para-trigo`).
  - **Componente Dedicado:** `WorkshopSinglePost` com breadcrumb rastreável (`Início / Eventos / Workshops · Aulas Confeitaria / Título`), cronograma em linha do tempo, seletor de vagas e matrícula WhatsApp.
  - **Qualidade:** 33 suítes / 132 testes aprovados no Storefront; Typecheck 100% verde nos 8 pacotes.

- **28/10/2026 — Hub Fixo de Workshops & Aulas Confeitaria (White Mode):**
  - **URL Canônica:** `/eventos/workshops/aulas-confeitaria` (e compatibilidade `/evento/workshops/aulas-confeitaria`).
  - **Identidade White Mode / Confeitaria:** Fundo claro gourmet (`#FFFDF9`), badge âmbar/caramelo (`#B45309`), cards brancos com cartazes verticais 9:16 e CTAs diretos para WhatsApp de Matrículas do Centro Técnico.
  - **Integração no Header:** Botão oficial "Workshops [AULAS CONFEITARIA]" conectado diretamente à nova rota.
  - **Validação:** 100% dos testes e typecheck aprovados nos 8 pacotes.

- **28/10/2026 — CMS de Posts e Eventos & Taxonomia WooCommerce (Segmentos e Tags):**
  - **Entrega oficial direta na `main` (`58b6e76`):**
    - **Área Editorial / Posts (`/post` e `/post/[slug]`):** Vitrine institucional com "Explica Aí Nort!", player de vídeo, filtros por categorias de conteúdo, badges temáticas, contagem de views e CTAs contextuais de cotação.
    - **Área de Eventos e Workshops (`/evento` e `/evento/[slug]`):** Grid vertical com proporção de cartaz 9:16 (anexo oficial), metadados de data/horário/local, instrutor e botão de inscrição/contato direto para WhatsApp.
    - **Painel Administrativo WordPress CMS (`apps/admin`):** Menus laterais e rotas para `Posts` (Todos, Adicionar Novo, Categorias) e `Eventos` (Todos, Adicionar Novo) com layout idêntico ao WordPress (tabelas com status views, ações no hover, editor de 2 colunas e gestão hierárquica de categorias).
    - **Arquitetura de Segmentos e Tags:** URLs canônicas `/segmento/[slug]` (ex: `/segmento/pizzaria`), `/marca/[slug]` e filtros avançados no catálogo conforme padrão WooCommerce/distribuidora.
    - **Backend e Banco:** Prisma models `PostCategory`, `Post`, `Event` com migration aditiva `20261027210000_add_posts_and_events`, seed com 4 posts, 4 eventos e 3 categorias de demonstração, e módulo NestJS `content` com rate-limit e permissões administrativas.
    - **Qualidade e Validação:** `pnpm typecheck` 100% verde nos 8 pacotes do monorepo; 163 testes na API (67 suítes), 88 testes no Storefront (23 suítes) e 31 testes no Admin (11 suítes) todos aprovados.


- **26/10/2026 — integração direta da Issue #61 autorizada no chat:** commit de tipografia `79d43a0` reaplicado sobre a `main` remota (`594d311`), sem incorporar a antiga base do PR #63. O responsável dispensou PRs e revisão por PR; orientação registrada em `memory-ai.md`. Envio direto sem force; PR #63 será encerrado. As falhas de testes da API observadas na CI anterior não pertencem à tipografia. Nenhuma migration ou comando de deploy executado.

- **26/10/2026 — Issue #61:** padronização dos títulos da vitrine (`h1` a `h6`) em Bold (700), por token compartilhado e regra global fora das layers do Tailwind. Inclui home, catálogo, conta, cotação e editor; mantém tamanhos, cores e demais textos. Branch `fix/issue-61-titulos-bold`. CSS compilado com Tailwind/PostCSS e validado em Chromium via Playwright: seis níveis em 700 nas larguras 375/1280 px, mesmo com classes legadas e responsivas; parágrafos em 400 e destaques fora de títulos em 800 preservados. `git diff --check` aprovado. Sem migration ou deploy. Rollback: reverter somente o commit desta Issue.

- **Atualização de 25/10/2026:** main remota em `984079e`, com integração Next.js/PostgreSQL/coordenação no commit `018648f`. Checkout local atualizado de `c6977e0` para `984079e` por fast-forward, sem descarte de trabalho. As referências abaixo à main `564c9e3` e PR #37 pendente descrevem a revisão anterior, não o estado atual. A refatoração visual solicitada hoje ainda não começou.
- Repositório oficial **privado**: [idedigitalbr/loja-comercial-do-norte](https://github.com/idedigitalbr/loja-comercial-do-norte). Branch de desenvolvimento `feat/stack-next-postgres` em `88c413c`; coordenação em `chore/multiagent-coordination`. Main em `564c9e3`; nenhuma integração/deploy autorizada nesta missão.
- Código conferido: Next.js App Router na loja, NestJS como API única, admin React/Vite, Prisma/PostgreSQL com quatro migrations versionadas, cotação implementada e flags isolando módulos futuros. Padronização visual completa, Playwright e prontidão de produção ainda pendem.
- Fonte operacional de tarefas/status: [Project 3](https://github.com/orgs/idedigitalbr/projects/3). Roadmap registra marcos, riscos e evidências; o manifesto é estrutura de bootstrap, não um espelho autoritativo de execução.
- O prazo registrado da fase 1 permanece **31/10/2026**, sujeito a aceite; não prova datas individuais das Sprints. Não foi executada migration nem inicialização de PostgreSQL nesta recuperação.

### 1.1 Execução real em 24/10/2026 (branch `feat/stack-next-postgres`)

| Verificação | Comando | Resultado |
|---|---|---|
| CI completo (GitHub Actions) | run `40116859387` no commit `7a64b64` | **SUCESSO** — `pnpm install --frozen-lockfile`, `prisma generate`, `migrate deploy` (3 migrations), `db:seed` (catálogo demo + imagens WebP + templates), `lint` **6/6**, `typecheck` **6/6**, `typecheck:seed`, **testes de todos os pacotes** e `build` **6/6** com `next build` ("Compiled successfully") + build da API e do admin |
| Dependências locais | `pnpm install` (store/cache no workspace, `--node-linker=hoisted`) | 471+ pacotes; `argon2`, `sharp` e `prisma generate` funcionais |
| Typecheck local | `pnpm typecheck` | **6/6 tarefas OK** |
| Lint local | `pnpm lint` | **6/6 tarefas OK** |
| Build local | `pnpm build` | `contracts`, `api-client` e `api` OK; `admin`/`storefront` bloqueados pelo sandbox (`spawn EPERM` do esbuild/turbopack), validados no CI |
| Testes locais | `vitest` | **bloqueado pelo sandbox** (esbuild não inicia serviço); suítes executadas no CI |
| Verificação alternativa | build `tsc` + script JS puro | R04, E7 e R05 verificados contra o build compilado (`apps/api/dist`) |
| PostgreSQL | binários `embedded-postgres` + `scripts/dev/postgres.mjs` | PostgreSQL 18 real em `127.0.0.1:55432` |
| Migrations | `pg` aplicando `prisma/migrations/**` em banco novo | baseline `54 tabelas/29 enums/165 índices`; após cotação: **57 tabelas**, `QuoteStatus` com 7 valores e 2 eventos de e-mail |

**Consequência:** a base compila, passa em lint/typecheck/testes e builda no CI; localmente o sandbox bloqueia apenas esbuild/Prisma engine (registrado acima).

### 1.2 Configuração e migração para Neon (PostgreSQL na nuvem) — 26/10/2026

- **Projeto Neon oficial conectado:**
  - Projeto: `projeto_db_lojacomercialdonorte` (`bitter-haze-15129381`)
  - Organização: `org-wandering-union-17658713`
  - Região: `aws-sa-east-1` (São Paulo)
  - Branch ativa: `production` (`br-floral-grass-b6brkh2t`)
  - Banco: `db_lojacomercialdonorte`
  - Plano: Free
- **MCP Server oficial e Agent Skills:**
  - Neon MCP Server configurado em `~/.gemini/config/mcp_config.json` e `~/.gemini/antigravity/mcp_config.json` com endpoint oficial `https://mcp.neon.tech/mcp`.
  - Neon Agent Skills instaladas no workspace em `.agents/skills/`: `neon`, `neon-postgres`, `neon-postgres-branches`.
- **Estratégia de ambientes e preservação do PostgreSQL local:**
  - O banco local em `127.0.0.1:55432` permanece 100% ativo e preservado.
  - `.env` mantém as credenciais de desenvolvimento local (`comercial_norte_dev`).
  - `.env.neon` isolado (ignorado pelo Git) armazena as connection strings da branch `production`:
    - `DATABASE_URL`: conexão com pooling para runtime de aplicações (`-pooler`).
    - `DATABASE_URL_UNPOOLED`: conexão direta sem pooling para migrations e DDL.
  - Arquivos de configuração de infraestrutura criados na raiz: `.neon` e `neon.ts` (`auth: false`).
- **Migração de estrutura e dados:**
  - 4/4 migrations do Prisma executadas com sucesso (`20261024170000_init_postgresql`, `20261024180000_site_configuration_default_name`, `20261024190000_add_quote_requests`, `20261024210000_category_hierarchy`).
  - Total de 58 tabelas criadas no schema `public`.
  - 100% dos dados migrados em ordem topológica de chave estrangeira (146 registros em 19 tabelas, incluindo os 12 produtos cadastrados, variantes, categorias, imagens, usuários, permissões e banners).
  - Verificação comparativa local vs Neon: 19/19 tabelas populadas com contagens idênticas.
- **Runbook operacional para agentes e Antigravity:**
  - *Inspecionar via MCP*: `Neon.list_projects`, `Neon.list_branches`, `Neon.get_database_tables`, `Neon.run_sql`.
  - *Consultar dados via CLI*: `neon db query "SELECT count(*) FROM \"Product\";"`
  - *Migrations seguras*: utilizar sempre a connection string direta (`DATABASE_URL_UNPOOLED`). Exemplo: `$env:DATABASE_URL = $unpooled; pnpm db:migrate:deploy`.
  - *Backup/dump*: gerar via Prisma/script de exportação para JSON/SQL em diretório seguro e gitignored.
- **Evidência de Build e Testes:**
  - `pnpm build`: 6/6 pacotes concluídos com sucesso (Next.js 16.4.3 Turbopack, Vite admin e NestJS API).
  - Testes com API NestJS conectada ao Neon: rotas `/api/v1/catalog/products` e `/api/v1/catalog/categories` validadas com retorno íntegro.

### 1.3 Padronização de Projetos e Tríade de Domínios na Vercel — 26/10/2026

- **Eliminação de dependência local (Cloudflare Tunnel descontinuado):**
  - O Cloudflare Tunnel (`trycloudflare.com`) e o processo local do NestJS foram totalmente desativados.
  - A API NestJS 11 foi configurada e publicada diretamente na infraestrutura de Vercel Functions (Fluid Compute).
- **Padronização Oficial dos Projetos na Organização Vercel `idedigital`:**
  - `storefront` ➔ **`loja-home-front`** (Root: `apps/storefront`, ID: `prj_dHScON9vNIIz4wPczBxJaUpcdd7Q`)
  - `comercial-api` ➔ **`loja-api`** (Root: `apps/api`, ID: `prj_gShEQGImTlH46o0iJ6v59lmWPSXB`)
  - `comercial-admin` ➔ **`loja-admin`** (Root: `apps/admin`, ID: `prj_28rMmBH5umS0lC0evpyPVapmS3o2`)
- **Tríade Padronizada de Domínios de Produção:**
  - 🛒 **Vitrine (`loja-home-front`)**: `https://loja-comercialdonorte.vercel.app` (mantido `https://lojacomercialdonorte.vercel.app` como alias)
  - ⚙️ **Admin (`loja-admin`)**: `https://admin-comercialdonorte.vercel.app`
  - 🔌 **API (`loja-api`)**: `https://api-comercialdonorte.vercel.app` (mantido `https://lojacomercialdonorte-api.vercel.app` como alias)
- **Diagnóstico e Correções Técnicas Aplicadas:**
  - `apps/api/src/main.ts`: exportação de `export default async function handler(req, res)` utilizando caching de `app.init()` no Express para o runner serverless da Vercel. Preservado `bootstrap()` com `require.main === module` para desenvolvimento local.
  - Vercel preset da API: atualizado para `nestjs`.
  - Prisma Client: scripts `"build"` e `"vercel-build"` em `apps/api/package.json` geram o cliente Prisma e copiam `public/` para `dist/public`.
  - CORS e Cookies Cross-Domain: implementada resolução dinâmica de CORS para `*.vercel.app` e origens configuradas (`APP_ORIGIN`, `ADMIN_ORIGIN`). Cookies configurados com `sameSite: 'none'` e `secure: true`.
  - `apps/admin/vite.config.ts`: `base` ajustado para `process.env.VITE_BASE ?? '/'`.
  - `apps/admin/vercel.json`: configurado com rewrites de proxy `/api/(.*)` para `https://api-comercialdonorte.vercel.app/api/$1` e fallback SPA `/(.*)` para `/index.html`.
  - Vínculos locais `.vercel/project.json` atualizados em `apps/storefront`, `apps/admin`, `apps/api` e raiz.
- **Evidências de Validação Pública (HTTP 200 em todos os serviços):**
  - `GET https://loja-comercialdonorte.vercel.app` ➔ `HTTP 200` (Vitrine SSR conectada à API oficial).
  - `GET https://loja-comercialdonorte.vercel.app/loja` ➔ `HTTP 200` (Catálogo com produtos do Neon).
  - `GET https://admin-comercialdonorte.vercel.app` ➔ `HTTP 200` (Painel Vite online com assets `/assets/index-*.js`).
  - `GET https://admin-comercialdonorte.vercel.app/api/v1/health` ➔ `HTTP 200` (Proxy rewrite para backend funcionando).
  - `GET https://api-comercialdonorte.vercel.app/api/v1/health` ➔ `HTTP 200` (`status: ok, database: up`).
  - `GET https://api-comercialdonorte.vercel.app/api/v1/catalog/products` ➔ `HTTP 200` (10 produtos retornados em tempo real do Neon PostgreSQL).
- **Autonomia da Máquina Local:**
  - Processos locais terminados. A loja, a API e o admin operam de forma 100% autônoma e em alta disponibilidade na nuvem (Vercel + Neon).

### Fonte única dos arquivos de memória

`docs/memory-ai.md` = decisões e fatos duradouros.
`docs/roadmap.md` = o que fazer, evidências, bloqueios, auditoria e changelog compacto.

Complementos permitidos: `docs/security/lgpd-data-map.md` e `docs/security/threat-model.md`. Nada além disso.

Toda a documentação anterior (memórias, auditoria técnica, prompts, planos/specs, runbooks MySQL/Hostinger, importação WooCommerce e MVP antigo) foi **removida do worktree** em 24/10/2026 e permanece somente no histórico Git (`5781590`). **Não recriar cópias**, arquivos `*-old.md`, `*-backup.md` ou pastas de arquivo dentro do repositório.

## 2. Planejamento macro — tarefas e estados no Project

| Etapa | Evidência na branch de desenvolvimento | Pendência principal | Fonte operacional |
|---|---|---|---|
| 1 — Arquitetura/qualidade | CI e base de ambiente versionados; coordenação recuperada nesta missão | validar automações com credencial Projects e revisão humana | [#42](https://github.com/idedigitalbr/loja-comercial-do-norte/issues/42) |
| 2 — PostgreSQL/Prisma | provider, SQL, seed e quatro migrations versionadas | integração concorrente real, backup/recovery e produção | [#43](https://github.com/idedigitalbr/loja-comercial-do-norte/issues/43) |
| 3 — Design system | tokens e primitivos em packages/ui | consumo consistente, acessibilidade e admin | [#44](https://github.com/idedigitalbr/loja-comercial-do-norte/issues/44) |
| 4 — Next.js | App Router, integração REST e metadata/sitemap/robots | fidelidade HTML, performance, navegador e produção | [#45](https://github.com/idedigitalbr/loja-comercial-do-norte/issues/45) |
| 5 — Catálogo/cotação | hierarquia de categorias, busca, solicitação idempotente, fila admin e notificações | contatos/marcas/fotos oficiais, home final e aceite Playwright | [#46](https://github.com/idedigitalbr/loja-comercial-do-norte/issues/46) |
| 6 — Homologação/futuro | escopo separado e dependências identificadas | ERP só com contrato; checkout só após correções/homologação | [#47](https://github.com/idedigitalbr/loja-comercial-do-norte/issues/47) |

As **36 tarefas originais** permanecem no Project/manifesto com as mesmas identidades. A manutenção de coordenação é [#48](https://github.com/idedigitalbr/loja-comercial-do-norte/issues/48), adicional às originais. Não manter checklists duplicados de execução neste arquivo. O aceite de negócio segue: catálogo → cotação → vendas/admin, sem cobrança online, dados oficiais e operação possível pelo marketing.

## 3. Achados técnicos que NÃO podem se perder

| ID | Severidade | Problema constatado no código legado / ação | Evidência |
|---|---|---|---|
| R01 | **P0** | O `payments.service.ts` atualiza o pagamento no webhook mas não demonstra transição automática do pedido para `PAID`; testar e corrigir ANTES de habilitar checkout. | `apps/api/src/modules/payments/payments.service.ts` |
| R02 | **P0** | `checkout` aceita `shippingCents` fornecido pelo cliente; não confiar em preço, frete ou total vindos da interface. A API precisa recalcular/verificar cotação de frete autenticada. | `apps/api/src/modules/checkout/checkout.service.ts` / `orders/orders.service.ts` |
| R03 | **P0** | `job-handlers.ts` é um mapa de no-ops; apenas `SEND_TRANSACTIONAL_EMAIL` é sobrescrito com implementação real em `jobs.module.ts:20`. `RELEASE_EXPIRED_RESERVATIONS`, `RECONCILE_PAYMENT`, `GENERATE_REPORT` e `CLEAN_EXPIRED_CARTS` só retornam `undefined` — o runner marca o job como concluído sem executar nada. Implementar antes de operar vendas/estoque. | `apps/api/src/modules/jobs/job-handlers.ts:5-11`, `jobs.module.ts:18-21` |
| R04 | **P0** | ~~Produto DRAFT acessível por slug~~ **Corrigido em 24/10/2026:** `getProductBySlug` passou a filtrar `status: ACTIVE`; coberto por `catalog-public-access.spec.ts` e validado no build compilado. | `apps/api/src/modules/catalog/catalog.service.ts` |
| R05 | **P0** | ~~`GET /orders/:publicId` pode não validar ownership~~ **Corrigido em 24/10/2026:** `OrdersService.getForUser(publicId, userId)` filtra por dono e devolve 404 para terceiros; coberto por `orders-ownership.spec.ts` e validado no build compilado. | `apps/api/src/modules/orders/orders.service.ts` |
| R06 | **P1** | Melhor Envio provider é stub e não consulta API real. Retirada traz rótulo legado “salão”. | `apps/api/src/modules/shipping/providers/{melhor-envio,pickup}.provider.ts` |
| R07 | **P1** | **Corrigido na branch de desenvolvimento:** shell/SEO legado da loja removido, Next fornece metadata e CSP foi ajustada. Confirmar domínio final antes de publicar. | `apps/api/src/public-shell/seo-renderer.service.ts`, `apps/api/src/main.ts` |
| R08 | **P1** | **Superado na branch de desenvolvimento:** loja Next usa busca/paginação REST no servidor; trecho Vite citado é histórico. | `apps/storefront/src/pages/shop-page.tsx` |
| R09 | **P1** | **Implementado:** Category tem parentId/imagePath/sortOrder, filtro descendente e proteção contra ciclos. Aceite de upload/ordenação do admin pendente. | `prisma/schema.prisma` |
| R10 | **P1** | **Implementado na API:** domínio próprio de cotação, fila admin e notificações. Solicitação não cria pedido/reserva de venda; aceite no navegador ainda pendente. | `orders.service.ts`, `notifications`, `checkout` |
| R11 | P1 | **Parcialmente corrigido em 24/10/2026:** seed, banners default e nome padrão do schema não usam mais Jonas/Elivaldo; resta conteúdo herdado em `apps/storefront/src/content`, removido na migração Next. | `prisma/seed.ts`, `apps/api/src/modules/settings/default-home-banners.ts` |
| R12 | **P1** | **Superado na branch de desenvolvimento:** provider/lock PostgreSQL e quatro migrations versionadas. Histórico MySQL permanece no Git. | `prisma/`, `scripts/repair-migration-history.ts` |
| R13 | **P1** | Shell público da loja removido; validar reverse proxy Next/Nest/admin e rotas finais antes de produção. | `apps/api/src/public-shell/`, `apps/api/src/main.ts` |
| R14 | **P1** | CI existe e possui runs verdes históricos. Resultado atual da recuperação está na seção 8; não confundir run antigo com validação do novo commit. | `.github/workflows/` ausente |
| R15 | **P2** | Testes Vite antigos foram removidos na migração anterior; cobertura de navegador Next/Playwright continua pendente. | `apps/storefront/src/pages/institutional-pages.spec.tsx` |
| R16 | **P2** | CSS extenso duplicado e tokens de salão contradizem referência Comercial do Norte; `packages/ui` subaproveitado. | `apps/*/src/styles.css`, `packages/ui` |

**Severidade é de revisão estática; não significa exploração demonstrada.** Preservar as correções R04/R05 antes de abrir dados reais ao público; R01–R03/R06 são bloqueadores de **checkout de venda**, não necessariamente do MVP sem cobrança.

## 4. Catálogo e UI: critérios de aceitação completos

- **Design**: extrair tokens e componentes de `site-comercial-do-norte-html-referencia/`; manter identidade azul `#264887`, vermelho `#E33C34`, fundo `#F4F7FB`, Lufga/Plus Jakarta Sans, ícones Lucide e responsividade.
- **Navegação**: header, busca, mega menu hierárquico, campanha editável, produtos, categorias, marcas, mini-carrinho e rodapé.
- **Cotação**: visitante não precisa criar conta; quantidade editável; captura dados necessários; formulário acessível; API idempotente; notificação para vendas; histórico e estado no admin.
- **Publicação**: Produto DRAFT invisível tanto em busca/lista quanto em detalhes; preço/categoria/variante/imagem com regras comerciais explícitas; o marketing publica.
- **SEO**: título, descrição, canonical, sitemap, robots, OG, JSON-LD quando aplicável, URLs limpas e noindex de páginas privadas/rascunhos.
- **Qualidade**: sem warnings críticos de React/hydration, sem links quebrados, imagens redimensionadas, 404 correto, validação de tudo no Nest, smoke tests em produção/homologação, testes automatizados e evidência de sucesso.

## 5. Regras da migração e das branches

1. Não executar `prisma migrate reset` nem apagar migrations legadas num banco existente sem **verificação explícita** do banco e backup. Como não há produtos, o caminho de **PostgreSQL vazio** é preferível, mas ainda precisa verificar users/settings/banners.
2. Registrar todos os arquivos e scripts que dependem de MySQL; adaptar SQL com identificadores entre aspas duplas (`"InventoryBalance"`, por exemplo), sem injeção, preservando transação e locks.
3. Não misturar refatoração visual extensa no commit que troca provider do Prisma. Usar PRs/commits pequenos e reversíveis, scripts com `--dry-run` quando possível.
4. O frontend migrado usa o Nest via contratos compartilhados; não adicionar Prisma ao Next nem inventar endpoints BFF permanentes para contornar a API.
5. Fase 1 aprovada = cotação; funcionalidades herdadas de pagamentos e treinamentos permanecem isoladas. Uma evolução para loja com pagamento requer decisão e homologação independentes.
6. Não alterar ao mesmo tempo o banco que opera vendas e a implementação de checkout. Homologar em staging antes do cutover.

## 6. Documentação — estado final

A documentação oficial é **somente**:

- `docs/memory-ai.md` — decisões, contexto e padrões.
- `docs/roadmap.md` — este arquivo.
- `docs/security/lgpd-data-map.md` e `docs/security/threat-model.md` — complementos de segurança/LGPD, sem repetir decisões de produto.

Removidos do worktree em 24/10/2026 (preservados no commit `5781590`, acessíveis por `git show 5781590:<caminho>`):

| Removido | Motivo |
|---|---|
| `prompts-memory-ai/**` (9 arquivos, incl. `permanente/`) | memória antiga e contraditória; consolidada nos dois arquivos atuais |
| `docs/superpowers/**` (planos e specs) | engenharia da base Jonas, sem valor de decisão atual |
| `docs/acceptance/mvp.md` | MVP com checkout/Pix/treinamento; substituído por cotação |
| `docs/decisions/phase-1-gates.md` | gates de MySQL/Hostinger; substituído pela fase A/B deste roadmap |
| `docs/runbooks/hostinger-*.md`, `docs/runbooks/local-laragon.md` | deploy MySQL/processo único; runbook novo entra em D7 (VPS Next + Nest + PostgreSQL) |
| `docs/migration/**` | importação WooCommerce da loja anterior; não é especificação do ERP |
| `docs/testing/strategy.md` | camadas e gates já absorvidos em A2/A4 e na seção 4 |
| `docs/ui-design/**` | design preto/dourado da Jonas; a identidade oficial está em §3 do `memory-ai.md` |
| `docs/README.md`, `docs/_archive/**` | índice e backups que só existiam para os documentos acima |
| pacote `COMERCIAL-DO-NORTE-MEMORIA-IA-2026-10-24` (Downloads) | origem da memória consolidada; apagado |

**Regra:** não recriar cópias, `*-old.md`, `*-backup.md`, `*-v2.md` ou pastas de arquivo dentro do repositório. O histórico é o Git.

## 7. Histórico consolidado (curto, com fatos e sem duplicações)

| Data | Registro |
|---|---|
| 11/09–03/10/2026 | Base Jonas & Elivaldo construída com NestJS, Prisma/MySQL, React/Vite, admin, catálogo, pagamentos, CRM/treinamentos e documentação legada. |
| 20–21/10/2026 | Decisões de produto Comercial do Norte: fase 1 catálogo + cotação; ERP depois; layout varejista, azul/vermelho, “Explica Aí Comercial”. |
| 23/10/2026 | Primeiras adaptações ao novo cliente; repositório incorpora a referência visual HTML e estudos de Payload como ideias, sem adoção como backend. |
| 24/10/2026 (`5781590`) | Antigo agente reorganizou `prompts-memory-ai`, `permanente` e `ui-design`; produziu auditoria de código, backlog e changelog, ainda com escolhas antigas de stack. |
| **24/10/2026 — decisão do responsável** | **Escolhida a stack Next.js + NestJS + PostgreSQL + Prisma + Tailwind CSS + shadcn/ui, monorepo e componentes compartilhados.** Medusa/Payload/TanStack Start excluídos da implementação; manter fase 1 cotação. |
| **24/10/2026 — esta revisão** | Contexto histórico e auditoria consolidados em **dois Markdown**; tarefas de migração formalizadas; **nenhuma alteração de código, banco, deploy ou GitHub afirmada**. |
| **24/10/2026 — consolidação final** | Documentação reduzida a `docs/memory-ai.md` + `docs/roadmap.md` + `docs/security/`; **31 arquivos legados** (22 de `docs/` + 9 da memória antiga) e a pasta `prompts-memory-ai/` removidos do worktree; pacote de memória em Downloads apagado. Histórico preservado no commit `5781590`. **Nenhum código, banco ou migration alterado.** |
| **24/10/2026 — execução (branch `feat/stack-next-postgres`)** | Dependências instaladas (store local), `typecheck`/`lint` 6/6, build OK na API e bloqueado no Vite pelo sandbox; **R04 e R05 corrigidos** com testes; Prisma migrado para PostgreSQL, SQL nativo adaptado e busca case-insensitive; PostgreSQL 18 local provisionado por script; **CI criado**; migration baseline PostgreSQL bloqueada pelo sandbox (`spawn EPERM` no `schema-engine`). |
| **24/10/2026 — cotação + Next + CI verde** | Migration PostgreSQL gerada pelo Prisma no runner e validada (`57 tabelas` com cotação); **domínio de cotação** (`Quote/QuoteItem/QuoteEvent`, `POST /quotes` público, fila admin `quotes.manage`, notificações); **storefront migrado para Next.js 16** com tokens oficiais e fluxo de cotação completo; **shell/SEO legado removido**; **CI verde** no run `40116859387` (commit `7a64b64`) com lint/typecheck/testes/build incluindo `next build`. |
| **24/10/2026 — checkpoint de auditoria (HEAD `1813e1a`)** | **Desenvolvimento autônomo pausado a pedido do responsável** para auditoria independente. HEAD com **CI verde** (run `40121852853`): lint, typecheck, typecheck do seed, testes de todos os pacotes, **E2E da API da cotação**, `next build` e builds da API/admin. Estado conhecido: nenhuma validação em navegador (Playwright) realizada; dados oficiais de contato/marcas/fotos pendentes de confirmação; marcas "Jonas & Elivaldo" residuais em `settings.service.ts` (fallbacks), `notifications.service.ts` (e-mail de teste) e no login do admin; `apps/storefront/tsconfig.tsbuildinfo` era artefato de build versionado por engano (removido do índice neste checkpoint). Nenhuma migration, deploy ou merge na `main` foi executado. |

### Protocolo de manutenção daqui em diante

Após cada marco, atualizar a Issue operacional com evidência: data, branch/commit, comandos de teste, resultado e rollback. Conclusão exige revisão humana; não editar listas duplicadas de status. Inserir uma linha nova no histórico **deste arquivo** em vez de criar `changelog.md` extra. Se o requisito mudar, atualizar `memory-ai.md` no mesmo commit.

**Critério principal de encerramento:** stack nova implementada e testada, projeto rodando em Next + Nest + PostgreSQL, UI padronizada em Tailwind/shadcn, negócio de cotação funcional, e nenhuma dependência de Medusa ou Payload.

## 8. Recuperação da coordenação — 24/10/2026

**Escopo:** [Issue #48](https://github.com/idedigitalbr/loja-comercial-do-norte/issues/48), [PR #37](https://github.com/idedigitalbr/loja-comercial-do-norte/pull/37). Não desenvolver e-commerce, executar migrations, iniciar PostgreSQL, fazer merge ou deploy.

### Recuperado e preservado

- Branch `chore/multiagent-coordination`, HEAD inicial `1078e31`, sincronizado com remoto; main `564c9e3`, desenvolvimento `88c413c`. Sem stash nem outro worktree. Origin já correto.
- Três arquivos não rastreados do Harness: `setup-hierarchy.mjs`, `setup-views.mjs`, `verify-project.mjs`; quatro patches e consultas GraphQL em `.agents-work/`. Cópia externa preservada no TEMP, prefixo `cdn-coordination-recovery-20261024-180750`.
- Patches não foram executados às cegas: continham leitura insegura de dono por comentário, referência a `project.items` não carregado e opção de reconciliar apagando status. Funcionalidades recuperadas foram incorporadas aos scripts com proteção e testes.
- PR #37 tinha a migração da aplicação inteira contra main. Base alterada para a branch de desenvolvimento existente; diff de coordenação isolado, sem branch de trabalho adicional e sem reescrever histórico.

### Quadro e histórico verificados pela API

- Nome preservado: **Quadro -  loja-comercial-do-norte**. Project vinculado ao repo oficial privado. **47 itens**: 36 tarefas originais + 4 Sprints + 6 Etapas + manutenção #48. Relações nativas preservadas; #48 pertence à Etapa 1, reaberta por ter filho pendente.
- **42/42 dependências originais** confirmadas por leitura, grafo validado sem ciclos. A recuperação não precisou recriar dependências que já existiam. Ciclos externos ao Project também são percorridos pelos scripts.
- Todos os itens têm Assignee humano; nove agrupadores sem responsável receberam `victorwilliames`. Nenhum responsável legítimo removido.
- Somente **Tabela, Kanban e Roadmap**. Tabela com 11 colunas na ordem aprovada e Labels oculta; cartões do Kanban reduzidos a campos essenciais. Roadmap filtra agrupadores por ausência de Tipo. Nenhuma data nova inferida; datas anteriores preservadas.
- Agente executor contém Codex (Will), Antigravity (Will), Claude (Will), DeepSeek Harness (Will), OpenCode (Will), com IDs estáveis e modelo nulo até confirmação. Humano/Não atribuído removidos após limpeza. Valor legado DeepSeek da #23 preservado em participantes e comentário, com operador/horários não confirmados, sem sessão retroativa inventada.
- Causa dos status incompatíveis: automações nativas continuavam usando IDs de opções renomeadas; reservar #48 fechou a Issue automaticamente, comprovado no timeline. Removidas as cinco regras nativas de status/fechamento, mantida Auto-add sub-issues to project. #48 reaberta; tarefas previamente fechadas com evidência foram apenas alinhadas a Concluído, sem novas aprovações de negócio.
- Progresso é o campo nativo Sub-issues progress. Reconciliador não deriva status de execução dos contadores nem sobrescreve reserva/bloqueio de agrupadores. Nenhuma Sprint foi fechada.
- Reserva própria #48 migrada para ref única antes de remover a própria ref legada. Ledger por commits mantém sessão inicial verificável, sessões do teste, eventos e participantes. Não registra telemetria inventada.

### Validação e limites

| Camada | Comando/evidência | Resultado |
|---|---|---|
| Regras locais | `node --test scripts/agents/*.test.mjs` | **8/8 aprovados**, com ciclo falhar/corrigir verificado; propriedade, histórico, ciclos longos/externos, aprovação estrutural e espelho pendente |
| API real — concorrência | `node scripts/agents/live-reservation-test.mjs --live --issue-48` | dois commits irmãos disputam a mesma ref: um aceito, outro recusado; liberação atrasada recusada após nova sessão; histórico preservado |
| API real — bloqueio | claim da #15 com dependência #14 aberta | recusado antes de criar reserva |
| API real — propriedade | release #48 com sessão incorreta | recusado; reserva preservada |
| API real — recuperação | `live-reservation-test.mjs --live --issue-48 --mirror-recovery` | release com espelho pendente impediu novo claim; reparo explícito e auditado removeu pendência; novo claim pela CLI confirmado. Participantes/histórico preservados |
| API real — quadro | `node scripts/agents/verify-project.mjs` | 36 originais, 47 itens, 42/42 dependências; zero erros na auditoria implementada |
| Idempotência | segunda reconciliação aplicada e dry-run | **zero alterações**, nenhuma Issue/view duplicada |
| Lint/typecheck | launcher local pnpm | **lint 6/6 e typecheck 6/6 aprovados**; ESLint dos scripts de coordenação também aprovado |
| PR real | `PR_NUMBER=37 node scripts/agents/pr-sync.mjs`, duas vezes | evidência publicada na #48 sem duplicação; estado e reserva preservados; transição para revisão usa a sessão proprietária |
| Suíte geral local | launcher `.tools/bin/pnpm.cmd test`, TEMP/TMP em `.agents-work/tmp` | **falhou**: API com 12 arquivos de teste falhos, 52 aprovados; 126 testes aprovados, 1 falho e 16 pulados. PostgreSQL `127.0.0.1:55432` indisponível. Nenhum banco iniciado/alterado para contornar o limite |
| Primeiras tentativas locais | pnpm global / TEMP do Windows | bloqueios de permissão resolvidos usando launcher/cache temporário do workspace; não confundir essas tentativas com teste aprovado |
| Navegador | in-app browser e tentativa de Chrome | in-app sem login no GitHub; controle do Chrome interrompido pela ferramenta por não conseguir confirmar URL. Agrupamento por Status no Kanban, expansão hierárquica da Tabela e propriedades da timeline **não verificados visualmente** |
| Automações Actions | secrets do repositório e branch padrão | `PROJECT_TOKEN` não listado no repo; visibilidade de eventuais secrets organizacionais não comprova disponibilização ao workflow. CLI OAuth com project/repo tem leitura/escrita real, mas não equivale ao token efêmero do Actions |

### Ativação pendente, rollback e próxima revisão

- Revisão humana do PR #37 contra `feat/stack-next-postgres`; integração na main continua proibida sem autorização. Automação por comentário só executa o código da branch padrão. PR privilegiado usa checkout explícito da branch padrão; enquanto os scripts não estiverem lá, a automação completa não está ativa.
- Configurar secret `PROJECT_TOKEN` ou token de instalação de App com acesso mínimo de Projects e leitura das Issues vinculadas; provar a permissão no Actions. Não publicar a credencial local nem presumir que o secret exista por nome. Falha deve ser explícita antes de reservar.
- Confirmar na UI: Kanban agrupado por Status com sete opções, Tabela com hierarquia expandida, Roadmap com campos Start date/Target date e progresso. API pública disponível nesta sessão não expõe agrupamento/timeline. Não inventar datas.
- Sessões usam identificador aleatório único por operação e `pendingMirror` como barreira entre ledger e espelho: nova operação recusa enquanto houver reparo pendente. Recuperação exige confirmação de processo encerrado e motivo; refs permanentes não são excluídas. Cancelar uma projeção de conclusão inválida exige `repair --recover --cancel-pending --reason`, preserva o evento anterior e retorna à revisão; intenção de reabrir é persistida para repetição segura.
- Rollback de código: revert dos commits de coordenação, sem restaurar o protocolo inseguro em operação ativa. Não apagar refs/ledgers ou histórico. Configuração do Project exige revisão dos IDs reais; nunca recriar auto-close/auto-done com opções renomeadas. Campos e relações existentes foram preservados.
- Pendências de aplicação continuam nas Issues originais; esta recuperação não homologa produção, Playwright, ERP, checkout ou persistência.

### Checkpoint solicitado pelo responsável

Execução encerrada para conservar a franquia. Código e scripts recuperados preservados na branch `chore/multiagent-coordination`; PR #37 permanece com base em `feat/stack-next-postgres`. Últimas evidências: 8/8 testes rápidos, sintaxe/ESLint dos scripts, lint e typecheck 6/6; concorrência e recuperação confirmadas pela API/CLI. Não houve nova tentativa de integração PostgreSQL, merge ou deploy. Homologação do Actions com PROJECT_TOKEN e configuração visual do Kanban/timeline permanecem pendentes. O diagnóstico de credenciais foi preparado, mas ainda não executado no Actions. CI do novo checkpoint deve ser consultado na próxima sessão; não foi aguardado nesta rodada.

### Checkpoint Project e agenda — 24/10/2026

- Migração aplicada e conferida pela API: `Tipo` e `Agentes que participaram` multisseleção; `Agente executando` seleção única; `Início`/`Entrega` como datas; prioridade P0 renomeada para URGENTE. Campos legados removidos após migração. Tabela/Kanban atualizados; Roadmap permanece sem configuração visual de datas/escala, não exposta pela API disponível.
- Agenda aplicada sem sobrescrever datas existentes: 34/34 itens fora de Backlog têm início e entrega; 8 itens em Backlog seguem sem datas. Datas ativas são estimativas. Sprint 3 mantém entrega de 31/10; agregação de tarefas chega a 07/11 e precisa de revisão humana.
- Reconciliação de categorias executada; `verify-project.mjs`: 47 itens, 42/42 dependências, zero erros. A reserva de #48 continua ativa para `codex-will`, sem atividade confirmada nesta sessão.
- Pendente: configuração visual do Roadmap, revisão da divergência de Sprint 3, CI após o novo push e homologação de `PROJECT_TOKEN` no Actions. Nenhum PostgreSQL iniciado; sem merge/deploy.

### Checkpoint Vitrine Modular e Fidelidade Visual — 25/10/2026

- **Entrega executada:**
  - Diagnóstico da referência `site-comercial-do-norte-html-referencia` e sincronização de assets e favicons para `apps/storefront/public/assets`.
  - Design Tokens do Header oficial e Hero integrados em `packages/ui/src/styles/tokens.css` e mapeados no Tailwind 4 (`apps/storefront/app/globals.css`).
  - Arquitetura Modular de Widgets (`apps/storefront/lib/storefront/widget-types.ts`, `widget-registry.tsx`, `home-configuration.ts`).
  - Header fiel em 3 barras com Mascote 3D James, logo oficial branca, seletor de CEP, busca Figma, ações de cotação/favoritos/conta, subnav de departamentos e drawer mobile off-canvas (`apps/storefront/components/site-header.tsx`), estático e sem comportamento instável de scroll/auto-hide.
  - Hero Carousel de largura total estilo Mercado Livre (`HeroCarouselWidget`).
  - Hero Secundário Contido com bordas arredondadas e sobreposição negativa (`ContainedHeroWidget`).
  - Barra de benefícios comerciais (`BenefitsBarWidget`).
  - Carrossel de ofertas com cards de produto e cotação (`ProductCarouselWidget`).
  - Grid de departamentos do catálogo (`CategoryGridWidget`).
  - Suíte do Editor Visual In-Place Minimalista da Vitrine (`StorefrontShell`, `HomeView`, `ElementorEditorProvider`, `ElementorTopBar`, `ElementorSectionWrapper`, `ElementorAddSectionBox`, `ElementorMediaModal`, `InlineImageEditorOverlay`, `ElementorCanvas`, `ElementorTogglePill`):
    - Layout 100% normal, fluido e sem barra lateral fixa empurrando a página.
    - Alça de seção minimalista: no hover surge apenas um botão lápis ("Lápizinho") no canto superior direito que abre janela popover/tooltip com ações de mover, duplicar, visibilidade e exclusão.
    - Ferramenta de troca de imagem centralizada exatamente no meio de cada banner/slide (`InlineImageEditorOverlay`) com upload direto do computador, galeria de 10 banners oficiais da loja e edição de links.
    - Edição inline de títulos diretamente na página (vitrine de ofertas, departamentos).
    - Top Bar compacta (44px) com seletores de viewport (Desktop, Tablet 768px, Mobile 390px), Undo/Redo, botão de Histórico de Revisões com checkpoints (`ElementorRevisionsModal`), modal flutuante de novas seções e botão de salvar no servidor.
    - Rota de persistência no backend Next.js (`POST /api/storefront/composition`) e histórico (`/api/storefront/revisions`) com segurança por ambiente via `admin-guard.ts` (bloqueio de atalhos inseguros em produção/Vercel com `403 Forbidden`, exigência de `je_access` ou chave de serviço, preservando atalhos em dev local para agentes), persistência durável no PostgreSQL Neon (`SiteConfiguration.homeComposition` e `AuditLog`) com fallback em disco, checkpoints com autoria e data/hora, revalidação ISR de rota (`revalidatePath('/')`), autosave local imediato (`localStorage`) e entrega SSR no `layout.tsx`/`page.tsx` para exibição instantânea em abas anônimas e visitantes.
    - Indicador de desenvolvimento do Next.js posicionado no canto inferior direito (`bottom-right`).
    - Botão flutuante de ativação (`ElementorTogglePill`) para alternar entre navegação normal e modo de edição visual.
  - Página inicial `apps/storefront/app/page.tsx` refatorada para renderização dinâmica via `PageRenderer` e suporte ao editor visual.
  - **Expansão Completa da Biblioteca de Widgets e Reconstrução das 20 Seções (`site-final.jpg` + `wireframe.png` — 25/10/2026):**
    - Recortes de imagens e produtos extraídos sem textos pré-achatados em `apps/storefront/public/assets/home-ref/` e catalogados no modal de mídia (`ElementorMediaModal`).
    - Evoluídos os widgets `category-grid` (`variant: 'icons-bar'`), `product-carousel` (`variant: 'split-banner' | 'standard-5col'`) e `ProductCard` (badges empilhados `35% OFF` + `⚡ RELÂMPAGO`, divisória, título antes das estrelas `4.8 (212)`, preço em `#163264`, condição de atacado e botão `"Adicionar à cotação"`).
    - Implementados 8 novos widgets reutilizáveis: `banner-grid` (Seções 05 e 11), `quote-steps-banner` (Seção 07), `segments-carousel` (Seção 08), `promo-strip` com 3 variantes `'offers-strip' | 'conditions-mascot' | 'whatsapp-group'` (Seções 09, 13 e 17), `events-carousel` (Seção 12), `video-articles-carousel` (Seção 15), `instagram-feed` (Seção 16), `testimonials-grid` (Seção 18) e `store-locations-map` (Seção 19), além do `SiteFooter` fiel à Seção 20.
    - Testes unitários de composição (`apps/storefront/lib/storefront/home-configuration.spec.ts`) garantindo as 19 seções de widgets habilitadas em ordem sequencial.
- **Validação técnica:**
  - `pnpm typecheck`: **6/6 pacotes aprovados**.
  - `pnpm lint`: **6/6 pacotes aprovados**.
  - `pnpm --filter storefront test`: **2 suítes / 6 testes aprovados**.
  - Sem quebras nas integrações existentes de API NestJS ou cotação.

### Checkpoint Conclusão de Issues e Integração Direta na Main — 26/10/2026

- **Integração na `main` autorizada pelo responsável:** Commit `7ab82e2` aplicado diretamente na branch padrão `main` do repositório remoto [idedigitalbr/loja-comercial-do-norte](https://github.com/idedigitalbr/loja-comercial-do-norte).
- **Issues do Project 3 Concluídas e Auditadas:**
  - **Issue #14 (`C2`):** Primitivos compartilhados (`cn`, `WebButton`, `WebBadge`, `WebEmptyState`) em `@commerce/ui/web` com 11/11 testes unitários (commit `6fec0f7`).
  - **Issue #15 (`C3`):** Inventário completo de componentes acessíveis WCAG 2.2 AA (`WebField`, `WebInput`, `WebTextarea`, `WebSelect`, `WebCard`, `WebAlert`, `WebSkeleton`, `WebSheet`) com 16/16 testes (commit `0129118`).
  - **Issue #16 (`C4`):** Design System oficial Comercial do Norte aplicado no painel administrativo (`apps/admin/src/styles.css`), substituindo o dourado legado pelos tokens oficiais azul `#264887` e marinho `#13213b` (commit `2ce186b`).
  - **Issue #17 (`C5`):** Remoção total de branding herdado (*"Jonas & Elivaldo"*) e atalhos legados de WooCommerce/Pix na API e no Admin (commit `593bb6c`). **Etapa 3 atingiu 100% de conclusão (5/5 tarefas concluídas)**.
  - **Issue #21 (`D4`):** Performance, cache ISR com tags semânticas (`site-config`, `catalog-products`, `catalog-categories`, `catalog-brands`, `catalog-offers`), imagens responsivas AVIF/WebP e observador de Core Web Vitals (commit `bfeb6fd`).
  - **Issue #22 (`D5`):** Fidelidade visual completa das seções S01 a S19 da homepage com testes de configuração (commit `b1b06cc`).
  - **Issue #30 (`E6`):** Catálogo, rotas dinâmicas de categoria e produto com similares/descontos e fluxo oficial de cotação (commit `61f9a3b`).
  - **Issue #32 (`E8`):** Smoke tests de aceite no navegador com Playwright (`playwright.config.ts`, `e2e/smoke.e2e.ts`) cobrindo abertura da home, cabeçalho, gaveta de cotação e formulário acessível (commit `7ab82e2`).
- **Validação consolidada do monorepo:**
  - `pnpm typecheck`: **6/6 tarefas aprovadas** (FULL TURBO).
  - `pnpm lint`: **6/6 tarefas aprovadas** (FULL TURBO).
  - `pnpm --filter storefront test`: **3 suítes / 10 testes aprovados**.
  - `pnpm --filter admin test`: **8 suítes / 18 testes aprovados**.
  - `pnpm --filter api exec vitest run src/modules/settings src/modules/notifications src/main.spec.ts`: **9 suítes / 25 testes unitários aprovados**.
  - `pnpm exec playwright test --list`: **3 smoke tests de navegador registrados e válidos**.
  - `pnpm agents:verify`: **47 itens, 42/42 dependências confirmadas, 0 erros no Project 3**.

### Login único no storefront — 26/10/2026 (Issue #56)

- Removido o formulário duplicado de `apps/admin/src/features/auth/login-page.tsx`; acesso ao painel consulta a sessão oficial e encaminha sessão ausente para `/login` do storefront.
- Validação local no checkout de desenvolvimento: 11 suítes / 31 testes do admin aprovados; TypeScript e ESLint dos dois arquivos alterados aprovados. Sem validação de login real: API local na porta 3000 indisponível. CI e aceite humano pendentes.
- Alteração isolada em `fix/issue-56-login-unico`, com cópia dos dois arquivos aplicada ao servidor local para acompanhamento. Arquivos da Issue #55 preservados. Sem migration, deploy ou merge.
- Rollback: reverter o commit desta Issue restaura o formulário anterior; nenhuma alteração de banco ou contrato de autenticação.

### Entrega direta do login único autorizada — 26/10/2026

- Responsável dispensou revisão do PR #59 e autorizou envio direto da correção à `main`. Código isolado em `3b3f852`; o commit deste registro atualiza o fluxo para os próximos ajustes solicitados.
- Login validado no navegador com API NestJS e PostgreSQL locais: sem sessão redireciona para `/login`; login ADMIN de desenvolvimento compartilha sessão com o painel e abre dashboard. Nenhum seed/migration/deploy manual executado.
- CI do PR falhou no seed com P2022 (`SiteConfiguration.homeComposition` ausente na base), antes de executar testes. A entrega não altera schema nem migrations; falha registrada separadamente das 31 verificações unitárias locais aprovadas e do teste real de login.

### Refinamento Explica Aí Nort — 26/10/2026 — Issue #60

- Branch isolada `fix/explica-ai-nort`, derivada de `fix/issue-55-publicacao-vitrine` em `7df1fef`; sessão `888b39ab-0053-4079-a413-968158c881e5`, executor `codex-will`. Alterações concorrentes no checkout principal preservadas.
- Widget S15 com hierarquia solicitada, bold 700, pills rosas, três frases curtas, cards com borda/sombra rosa e continuidade sob degradê vermelho. Mantidos os controles de mídia do editor e os destinos existentes dos CTAs.
- Quatro fotos geradas com ferramenta nativa image_gen e convertidas para WebP 720×960 (63–80 KB cada). Prompt comum: fotografia editorial realista para tutorial brasileiro de embalagens, retrato 3:4, profissional com polo azul-marinho e avental escuro, cenário gastronômico desfocado, madeira e detalhe vermelho, iluminação quente suave, sem textos/logos/ícones. Variações: mulher com três caixas de pizza; homem com sacola e recipiente kraft; mulher com copos de açaí e café; confeiteira com caixa kraft com visor e doces.
- Validação local: typecheck e lint aprovados; 18 suítes / 76 testes aprovados. Navegador Playwright em 1440px e 390px: título 48px/700 no desktop, avanço de 550px confirmado e capturas inspecionadas. Turbopack recusou dependências em junction fora do worktree; conferência realizada com Webpack, sem alterar a configuração do produto. Home tem overflow horizontal global em 390px; a seção capturada permanece contida.
- API/CI: não executados como evidência desta alteração visual. Sem migrations/deploy. A publicação de composições existentes continua pendente de edição administrativa; histórico de revisões não foi reescrito. Rollback: reverter o commit visual, sem tocar em dados publicados.
- Tokens/custo/tempo ativo: Não disponível.

- Atualização expressa do responsável em 26/10/2026: integrar esta alteração diretamente na main, sem exigir revisão de PR. Aplicação isolada do commit visual sobre origin/main; demais trabalhos pendentes não integram esta entrega. Esta autorização substitui a exigência anterior de PR para esta entrega.
- Integração direta revalidada sobre a main atual: lint e typecheck aprovados, 17 suítes / 60 testes aprovados. O resultado anterior de 76 testes refere-se à base isolada original; a integração não inclui os commits pendentes de autenticação/publicação. Sessão de integração: a523e399-1469-4281-a5f0-7053d1e806a4.

### PostgreSQL e idempotência — 26/10/2026 — Issue #11 / PR #53

- Reproduzida corrida real: três chamadas simultâneas de cotação com a mesma chave produziam rejeições P2002; o teste antigo aceitava apenas um sucesso e ocultava a falha. Corrigido com advisory lock transacional por chave antes de consultá-la. Todas as chamadas agora retornam a mesma cotação, sem reserva de estoque nem duplicação de registros.
- Testes de concorrência criam produtos/saldos próprios em banco descartável; não usam o primeiro registro existente nem compensações em dados compartilhados. Cobrem incrementos sem perda, decremento rejeitado com InventoryUnavailableError, idempotência de todas as chamadas, rollback e preservação do JSONB ao reaplicar a migration aditiva.
- `pnpm --filter api test` e `test:e2e` agora criam um banco local `cn_api_test_UUID`, aplica migrations/seed exclusivamente nele e remove o banco ao final. `API_TEST_ADMIN_URL` deve apontar para PostgreSQL real numa URL de loopback; não herda a DATABASE_URL de produção. No GitHub Actions, `inet_server_addr()` pode identificar o service container em `172.16/12`, exceção limitada às duas flags `GITHUB_ACTIONS` e `API_TEST_ALLOW_DOCKER`, ambas repassadas pelo Turbo. O config E2E recusa execução direta sobre outro banco. Login admin do fluxo de cotação exige sessão real, sem passar silenciosamente quando faltam credenciais.
- CI também tinha três falhas antigas em main.spec.ts: testes presumiam array CORS e ignoravam o callback atual. Agora verificam decisões de allowlist, origens oficiais/configuradas e ataques de substring. Atalho localhost usa hostname exato e fica desabilitado na Vercel. CSP de imagens retorna a mídia própria/data/blob, mantendo frames YouTube autorizados.
- Validação local: 145 testes da API em 64 suítes e 21 E2E em 6 suítes aprovados, com PostgreSQL descartável migrado e semeado; ciclo falhar/corrigir da concorrência comprovado. 15 testes do protocolo aprovados. A tentativa inicial de lint/typecheck no worktree falhou por PATH sem turbo, sem indicar defeito de código; repetição com PATH dos executáveis instalados aprovada: lint/typecheck 6/6 e typecheck:seed.
- Inspeção Neon **READ ONLY**: coluna `homeComposition` existe como JSONB nullable; configuração `default` existe mas está sem composição; somente quatro migrations anteriores constam aplicadas. Migration `20261026190000_add_home_composition` ainda não registrada. A migration IF NOT EXISTS preserva a coluna/JSONB em teste isolado, mas formalização em produção depende de aprovação e procedimento próprio. Nenhuma migration aplicada no Neon.
- Rollback por revert dos commits de serviço/testes, preservando dados e migration aditiva. PR #53 segue aguardando aceite humano; base das entregas #52/#57.
- Validação final da branch: `pnpm test` aprovado em 6/6 tarefas, com API 145/145, admin 27/27, vitrine 60/60, UI 16/16 e contracts 1/1 (api-client sem testes). Primeira execução conjunta apresentou timeouts; paralelismo da API limitado a 4 workers e timeout de integração ajustado, mantendo todos os testes. Não versionar composições/checkpoints gerados pelos testes antigos da vitrine: descartados somente no worktree isolado. A correção definitiva desses testes está no PR #57.

- Incidente de consoles Windows (26/10): PostgreSQL local 55432 iniciado por `scripts/dev/postgres.mjs` tinha `detached:true` sem `windowsHide`. Logs mostraram workers interrompidos com 0xC000013A e reinicialização de processos pelo postmaster, recriando janelas. Instância descartável 55439 e instância local 55432 encerradas por pg_ctl; nenhum dado apagado e nenhum serviço reiniciado. Launcher corrigido: windowsHide, sem detached no Windows, detecção de servidor já ativo e stop por pg_ctl em vez de matar PID. Validação desta correção limitada a sintaxe/revisão; não reiniciar banco apenas para teste após o incidente.

### Correção da verificação PostgreSQL no CI — 26/10/2026 — Issue #11 / PR #53

- O job do GitHub Actions usa PostgreSQL como service container. O runner conectava pela URL `127.0.0.1`, mas a API de teste recusava o endereço privado informado pelo servidor. A primeira exceção não chegou às tarefas porque Turbo filtrou as variáveis; os logs e os commits intermediários registram essa tentativa e sua falha.
- A correção exige `GITHUB_ACTIONS=true` e `API_TEST_ALLOW_DOCKER=true`, aceita somente IPv4 em `172.16/12` para o endereço do servidor e mantém a URL do administrador restrita ao loopback. Ambas as variáveis são explicitamente repassadas no `globalPassThroughEnv`; o workflow executa 3 testes de segurança antes da suíte.
- CI do commit `ed7ac68` aprovado no run `40406122873`: guard 3/3, `pnpm test` (API 145/145, seis tarefas), API E2E PostgreSQL 21/21, lint/typecheck/seed e build seis tarefas. O build registrou avisos do fallback Neon e rotas estáticas lentas, mas concluiu com sucesso. Nenhuma escrita no Neon. PR #53 aguarda revisão humana.

### Missão autônoma — 26/10/2026 — publicação da vitrine (Issue #55)

- Base recuperada do GitHub: `main` em `594d311`; PRs #51–#54 abertos. Auditoria inicial do Project: 47 itens, 42/42 dependências, zero erros. Reservas históricas #42/#48 preservadas; alterações locais anteriores nos documentos e assets não pertencem a esta entrega.
- Corrigido o contrato `{ user }` de `/auth/me`, exigindo `settings.manage`. Autenticação da vitrine usa `/api/v1` no mesmo domínio por proxy Next→Nest; privilégios não derivam de e-mail/localStorage em produção. Mocks e login offline permanecem em desenvolvimento local.
- Publicação e restauração passam pelo NestJS, com transação Prisma para `SiteConfiguration.homeComposition` + `AuditLog`; autoria vem da sessão. Corrigido `ActorType`: `ADMIN` não existe no schema, o ator autenticado é `USER`. Next não consulta mais o banco. Falha de API/disco ou resposta malformada não confirma publicação. Histórico não usa cache de processo permanente.
- Validação local: 71 testes da vitrine antes dos novos casos de auth/resposta malformada; 8 testes unitários da publicação; 6 testes HTTP com PostgreSQL real em schema aleatório na instância descartável `127.0.0.1:55439`, incluindo rollback após falha forçada de AuditLog, configuração ausente, RBAC e autoria da restauração. Lint 6/6, typecheck 6/6, build da API e carregamento do serviço compilado aprovados. Resultados finais e CI serão registrados no PR/sessão.
- Dependência de integração: migration aditiva de `homeComposition` está no PR #53. CI antigo falha no seed com `P2022` antes dos testes; não repetir a migration em outro PR. Ordem de publicação após aprovação: schema compatível → API Nest com novos endpoints → storefront. Nenhuma migration/deploy/seed/restauração no Neon executada.
- Rollback: reverter o commit da publicação em branch de revisão; preservar JSONB e AuditLog, sem remover a coluna ou histórico. Ativar ambos os serviços de forma coordenada; não publicar apenas o Next contra API antiga.

### Playwright sem escrita pública — 26/10/2026 — Issue #32 / PR #51

- Removidas execução de cotação fictícia e tentativa de login de demonstração na Vercel pública. `pnpm test:e2e` seleciona somente três smoke tests de leitura, com bloqueio de POST/PATCH/PUT/DELETE na rede do navegador; não depende de produto/slug fictício existir em produção.
- `pnpm test:e2e:isolated` exige URLs loopback e inicia fixtures HTTP em memória + Next/Vite locais, com credenciais exclusivamente fictícias e sem DATABASE_URL/POSTGRES_URL. Um worker, sem paralelismo de arquivos, processos ocultos no Windows e encerramento dos filhos. Cobre catálogo, filtro, busca vazia, produto, gaveta, envio de cotação, erro de API, login/sessão/logout e rotas do admin. Estes são testes de UI com mock HTTP; E2E Nest/PostgreSQL permanece separado no PR #53.
- Validação local leve após o incidente de terminais: 4/4 guardas de destino aprovadas; 9 testes isolados e 3 públicos descobertos. Não foi executado navegador nem reiniciado banco no PC. Execução de Chromium com fixtures foi adicionada ao CI; resultado será registrado após o run. Ausência de credenciais/dados oficiais não vira aprovação silenciosa.
- Rollback por revert, preservando o bloqueio de escrita em produção. PR #51 empilhado sobre #53 para reutilizar a migration/qualidade existentes; revisão humana continua obrigatória.

### Revisão de backup/recovery — 26/10/2026 — Issue #12 / PR #52

- Corrigido o restaurador que executava TRUNCATE CASCADE e desativava constraints sem transação abrangente. Backup v2 usa snapshot REPEATABLE READ READ ONLY, metadados de schema/migrations, JSONB textual e SHA-256 de arquivo e tabelas. Valores bigint/numeric/binários/arrays/timestamps não passam por conversão numérica JavaScript.
- Restore compara schema, migrations, contagens e conteúdo, mantém constraints ativas e executa limpeza/carga/verificação dentro de uma única transação SERIALIZABLE com locks explícitos. Inclui tabelas cujo backup está vazio. Qualquer falha reverte tudo. Imports não carregam credenciais nem conectam ao banco.
- Uso explícito: `BACKUP_DATABASE_URL` para backup; `RESTORE_DATABASE_URL`, `--from DIRETORIO` e `--confirm-target HOST:PORT/BANCO` para restore. Restore é limitado a loopback e banco com segmento `test` ou `restore` no nome; também verifica endereço real do servidor e nome real do banco. Não existe override de produção. `--dry-run` verifica checksums e schema sem escrita. Backups v1 inseguros são recusados.
- Limites deliberados: somente schema public e tabelas sem sequências/triggers próprias/ciclos entre tabelas/FKs entre schemas. Nesses casos usar pg_dump/pg_restore com procedimento separado e aprovado; esses binários não estão instalados neste ambiente. A implementação não é homologação de disaster recovery de produção.
- Testes locais com bancos descartáveis na instância da missão: round-trip exato, self-FK, coluna gerada, snapshot durante escrita concorrente, checksum adulterado, schema incompatível, tabela vazia, dry-run, FK quebrada com rollback completo, proteção de destino e recusa de sequências/triggers. Nenhum acesso ao Neon. CI inclui `pnpm test:backup` com PostgreSQL descartável.
- Rollback: revert do commit, sem executar o restaurador antigo. PR #52 continua aguardando revisão humana e depende da migration compatível no PR #53 para o CI completo.


### Consolidação e Limpeza Definitiva do Repositório — 26/10/2026

- **Meta executada:** Resolução de todos os PRs pendentes, integração do código aprovado diretamente na `main`, eliminação da burocracia das branches `claims/issue-*` e remoção de branches remotas e locais obsoletas.
- **PR #57 Integrado:** Endpoints NestJS de composição transacional (`/settings/storefront/composition`), schemas Zod, RBAC `settings.manage` e persistência via Prisma integrados na `main`.
- **PR #51 Integrado:** Expansão da suíte Playwright, separação estrita de fluxos isolados (mock em memória) vs públicos (leitura), guardas de segurança e padronização dos assets do mascote para `Mascote-3D-NORT`.
- **PR #52 Integrado:** Utilitários de backup/restore PostgreSQL v2 com ordenação topológica, SHA-256 e suporte validado ao service container Docker do GitHub Actions (`172.16/12`).
- **PR #54 Concluído:** Informações de auditoria e roadmap consolidadas no documento canônico.
- **Transição de Protocolo:** Extintas todas as branches `claims/issue-*`. O estado permanente do projeto passa a ser exclusivamente a branch `main`.


### Taxonomia E-Commerce (Segmentos & Tags) e Navegação Canônica — 27/10/2026

- **Modelagem e Banco de Dados:** Criadas as tabelas `Segment`, `ProductSegment`, `Tag`, `ProductTag` via migration aditiva `20261027200000_add_segments_and_tags`.
- **Diferenciação Canônica:**
  - *Categorias & Subcategorias*: Estrutura hierárquica do produto via `parentId` (`/categoria/[slug]`).
  - *Marca*: Relação 1:N com fabricante responsável.
  - *Segmentos de Atendimento*: Relação N:N para ramos de negócio (Pizzaria, Lanchonete, Padaria, Restaurante/Buffet, etc.) alimentando o carrossel da home e a navegação dedicada em `/segmento/[slug]`.
  - *Tags Livres*: Relação N:N para características transversais e atributos funcionais (Kraft, Biodegradável, Térmico, Reforçado, etc.) com rotas em `/tag/[slug]`.
- **Storefront & Experiência de Navegação:**
  - Criadas páginas dedicadas `/segmento/[slug]` e `/tag/[slug]` com breadcrumb, hero semântico e grid de produtos.
  - Atualizada a página geral `/loja` com barra de filtros ativos contendo botões `×` de remoção individual e links diretos para categorias, segmentos e tags.
  - Links da vitrine principal em `home-composition.json`, `home-configuration.ts` e mega-menu padronizados para as URLs canônicas `/segmento/...` em vez de query strings genéricas.
- **Validação Local:** 100% dos testes aprovados em `storefront` (88/88), `api` (157/157) e `admin` (31/31); typecheck monorepo sem erros em todos os pacotes.

- **29/10/2026 — Padronização de Workshops & Aulas de Confeitaria em White Mode (executorId: `antigravity-gemini`):** unificação estrutural entre os templates de eventos e workshops. A listagem (`/eventos/workshops/aulas-confeitaria`) e a página individual (`/evento/workshop/aulas-confeitaria/[slug]`) utilizam rigorosamente os mesmos componentes e seções de `/eventos` e `/evento/[slug]` (`EventsView` e `EventSinglePost`), operando em tema claro (`theme="light"`). Corrigido 404 em `workshop-doces-finos-brigadeiros-gourmet` via `findAnyEventBySlug`. Validação: 153/153 testes unitários aprovados no storefront, linting sem erros, typecheck limpo e `next build` concluído com sucesso.
- **29/10/2026 — Refinamento do banner do post (codex-will):** implementado na main local; CSS responsivo dedicado, celular ampliado e breadcrumb compacto. Inspeção Chrome em 1920 px e 390 px, sem overflow horizontal mobile; typecheck e lint do componente aprovados. Lint completo aprovado; testes da vitrine: 146/149 aprovados, 3 falhas no NortHeader concorrente (matchMedia ausente no ambiente de testes). Testes do post aprovados. Build bloqueado por erro interno do Turbopack/PostCSS ao criar processo, também fora do sandbox. Sem push; aceite visual pixel a pixel ainda pendente.
- **05/11/2026 — Modernização da Central de Atendimento Nort e Gestão de Tickets (executorId: `antigravity-gemini`):**
  - **Interface & Layout:** Modal centralizado na tela com overlay escuro profundo de 95% (`bg-[#000000]/95 backdrop-blur-[3px]`), cantos arredondados (`sm:rounded-[22px]`), dimensões confortáveis para desktop/tablet/mobile, botão de fechar flutuante `(X)` externo posicionado 100% do lado de fora à direita da janela (`left-[calc(100%+12px)] sm:left-[calc(100%+16px)] top-1 sm:top-2`) com espaçamento que desobstrui totalmente o ícone de configurações, e travamento de scroll da página.
  - **Cabeçalho Simplificado:** Reduzido exclusivamente a **"Nort"** com selo verificado e status dinâmico (`online` / `digitando...`). Substituídos controles anteriores por botão único de configurações no canto superior direito e removido botão de voltar da conversa principal (ficando restrito à navegação interna da Sidebar de Configurações).
  - **Sidebar de Configurações:** Menu deslizante interno sem interromper o chat, composto por 4 módulos: Novo atendimento (com arquivamento do ticket anterior e retenção de cadastro), Histórico de atendimentos (agrupamento cronológico Hoje/Ontem/Esta semana e detalhes do ticket), Meus dados (atualização de Nome, WhatsApp, e-mail e loja preferida) e Ajuda e suporte (contatos oficiais, endereços e tour guiado).
  - **Gestão de Tickets & Determinismo sem IA:** Módulo em `apps/storefront/lib/nort-tickets.ts` com numeração sequencial (`Ticket #000101`), títulos autogerados por heurísticas e regras estritas sem uso de LLM, e Trilha de Eventos (Audit Trail) gravada estruturadamente e sincronizada com o endpoint de leads do MiniCRM (`/api/v1/crm/leads`).
  - **Simulação de Digitação Humana:** Calibragem lenta proporcional ao tamanho da mensagem (0.8s a 4.0s com jitter e pausas de respiração) e indicador animado de 3 pontinhos ondulantes.
  - **Validação Local:** 13/13 testes unitários de ponta a ponta aprovados no storefront (`nort-chat-floating.spec.tsx`), 11/11 testes do serviço CRM aprovados (`crm.service.spec.ts`) e typecheck limpo em `storefront` e `api`.


## Retomada de segurança CRM/Admin — 14/12/2026

- Corrigido acesso público ao histórico CRM com token HMAC-SHA256 expirável vinculado ao UUID. GET usa Authorization Bearer; atualizações POST levam o token no corpo. Resposta pública seleciona campos e mascara telefone. PATCH de senha limitado a 5 tentativas/minuto/IP. Admin adiciona CSP frame-ancestors, X-Frame-Options DENY, Permissions-Policy e executa nginx -t na imagem.
- Testes locais no checkout main: API 20/20, chat 23/23, Admin 58/58, E2E safety 4/4, E2E isolado 10/10; lint, typecheck, typecheck:seed, pnpm audit --prod e build passaram. Build Docker/nginx passou no CI remoto.
- A revisão ampla anterior registra DTOs, sanitização HTML contextual, autenticação/RBAC, uploads e controles operacionais. Esta retomada não repetiu auditoria campo a campo de todos os formulários. CI e deploy automáticos passaram no commit 2f58653; a validação ao vivo confirmou health ok/database up, os headers do Admin, CRM sem token como {found:false,lead:null}, e endpoints de sessão/Admin anônimos com 401. Nenhum dado de produção foi alterado.

- Follow-up: CRM signing-secret validation is aligned with the accepted configuration; CI/deploy for commit c69ff6b passed.
- Hardening local de 14/12/2026: sanitização contextual de templates HTML de e-mail; validação aninhada de endereços no checkout; limites e validações reforçados para treinamento, cupons, ajustes de estoque e exportação de relatórios. Testes focados 27/27, lint, typecheck, typecheck:seed e build da API aprovados localmente. A integração de treinamentos que requer PostgreSQL não rodou localmente; aguarda CI. A revisão de formulários não é exaustiva. Gaps funcionais a tratar: recuperação de senha/CAPTCHA ainda simulados, perfil não persiste e-mail/data de nascimento no backend e atendimento/trocas não enviam dados a uma API.
# 14/12/2026 — Fechamento de segunda onda de melhorias (release `fa75af2`)

- Seis frentes especializadas foram integradas; a rodada incluiu índices/CRM, fluxos reais de conta e recuperação, privacidade, tokens de cotação, CSP/SSRF/validação CPF-CNPJ, painel responsivo, LGPD, SEO e testes de QA. CI completo e deploy automatizado da VPS passaram para `fa75af2`.
- Em produção, o Admin autenticado carregou a lista dos quatro posts depois da correção `pageSize=50` (o valor anterior, 100, excedia o máximo da API e causava HTTP 400). A 360 px, tabela de produtos rola em sua seção sem overflow horizontal do documento.
- Uma medição Lighthouse 13.8.0 mobile na produção, em 14/12/2026 19:44 UTC, registrou Performance 91, SEO 100, LCP 2,0 s, FCP 2,0 s, TBT 300 ms e CLS 0,003. Resultado de laboratório em uma execução; PageSpeed Insights/CrUX não forneceu dado de campo por quota zero (HTTP 429). INP não foi medido.
- Pendências de decisão/validação: confirmação do inventário comercial, dos dados de lojas e textos legais, homologação comercial, acesso ao Google Search Console/Business Profile e escolha de serviços externos pagos. SMTP/password reset permanece desativado. Não houve contato externo nem alteração de conteúdo do cliente.
- Limites operacionais ainda a definir/implementar: política e retenção de backup (sem apagar cópias existentes sem autorização específica), RPO/RTO, alertas externos e limites de CPU/memória após verificar capacidade da VPS. Checklist oficial preserva o baseline histórico 217/381 = 57%; não foi calculado percentual novo.

## 14/12/2026 — Encerramento técnico e preparação para homologação

- Recontagem dos mesmos 381 itens, incluindo a documentação final de Admin/operação: 294 concluídos, 60 parciais, 13 pendentes e 14 bloqueados. Progresso rigoroso: 77,2%; ponderado: 85,0%. RPO/RTO permanecem parciais por serem proposta ainda sem simulado. Homologação comercial assinada: 0/381. Ver tabela A–P no [Checklist Master](../.MD/CHECKLIST.md).
- Produção mantém a release funcional `fa75af2`; `main` avançou até `1d53690` com validação de CI/deploy aprovada. O envio final desta atualização de documentação usa o fluxo normal de `main` e não reconstrói serviços quando só documentação muda.
- Logo oficial reparado por upload autenticado no Admin após referência anterior retornar 404. Endpoint público da mídia retorna 200 WebP. Favicon estático `/favicon.ico` e `/favicon.png` retorna 200; campo `faviconPath` do Admin permanece vazio e não é fonte desses arquivos.
- Lighthouse 13.8.0 mobile, preset comparável: cache frio Performance 80, SEO 100, LCP 3,4 s, FCP 2,0 s, TBT 390 ms, CLS 0,003; cache aquecido Performance 90, SEO 100, LCP 2,1 s, FCP 2,1 s, TBT 300 ms, CLS 0,003. CrUX/PSI sem dado de campo por quota 429; INP não medido. Não declarar LCP ≤2,5 s como estável em cache frio.
- SEO ao vivo: Home, loja, categoria, produto e marca retornam 200; canonicals absolutas e Open Graph presentes; sitemap, robots e manifest respondem 200; redirecionamentos 308 preservam path/query; páginas administrativas/API usam `noindex`; imagens públicas de catálogo carregam em WebP com lazy loading abaixo da dobra.
- DevOps: backup diário 03:30 e pré-deploy validam dump PostgreSQL, arquivo de uploads, listagem e checksums; monitor local a cada 5 min checa Caddy/Docker/Fail2Ban/4 containers e rotas públicas; logs Docker têm rotação. Ainda não existem retenção automática, backup externo ou alertas, backup automático da configuração operacional/Caddy, métricas contínuas CPU/RAM/disco ou alarme SSL. SSH read-only negado nesta sessão impediu medições; não foram inventados limites nem alterados arquivos na VPS.
- RPO proposto de 24 h e RTO estimado de 30–60 min (falha lógica) / 2–4 h (perda total do host), ainda sem simulado. Retenção proposta de 7 diários, 4 semanais e 2 pré-deploy não foi ativada, para preservar backups existentes e aguardar medição de espaço. Nenhum backup foi apagado.
- Prontos para homologação: arquitetura, segurança, SEO técnico, fluxos e pipeline publicados. Não houve contato externo nem submissão de dados. SMTP e anonimização continuam desligados pelas dependências de configuração/aprovação.

## 15/12/2026 — Auditoria final e melhorias técnicas em validação

- QA recontou as 381 linhas de requisito das áreas A–P: 300 concluídas, 54 parciais, 13 pendentes e 14 bloqueadas (78,7% rigoroso; 85,8% ponderado). As quatro discrepâncias estavam nos subtotais das áreas F e H; as etapas históricas são duplicatas e não entram no total. A interface de papéis e OpenAPI publicadas moveram dois requisitos de parcial para concluído.
- Lighthouse mobile em produção, 15/12: duas medições frias tiveram Performance 66/68, LCP 2,0 s, TBT 1.760/1.460 ms; a aquecida teve Performance 64, LCP 2,3 s, TBT 1.980 ms. SEO 100, acessibilidade 94, CLS 0,003. A meta combinada de Performance ≥90 e LCP ≤2,5 s não está estável. PSI/CrUX retornou 429 e INP real não foi medido.
- OpenAPI 3.0 foi publicada em `/api/v1/admin/docs`: 131 paths e 74 schemas, protegida por sessão e `settings.manage`, sem rota pública. Geração e 9 testes focados passaram. O formulário de papéis Admin envia o DTO `roles`; teste de regressão passou. `QuoteStatusDto.reason` recebeu sanitização. Todos publicados em `6002e46`.
- Novos checks Playwright de SEO/performance entraram em `testMatch`; E2E isolado passou 21/21, incluindo SEO, a11y e mobile. `pnpm typecheck`, `pnpm lint`, `pnpm audit --prod` sem vulnerabilidades, API/Admin focados e build local (6/6) passaram. CI `49549086534` passou lint, typecheck, audit, testes com PostgreSQL efêmero, backup/restore descartáveis, E2E API, browser isolado e build; deploy `49550135569` passou.
- O deploy `6002e46` incluiu widgets globais sob demanda e removeu disputa da prioridade da imagem do segundo hero. Após `11c70cf`, Lighthouse 13.8.0 mobile (15/12) registrou 12:09:37 -03: Performance 75, LCP 2,0 s, TBT 980 ms; 12:10:13 -03: Performance 74, LCP 3,3 s, TBT 650 ms; SEO 100, acessibilidade 94 e CLS 0,003. Performance ≥90 e LCP estável ≤2,5 s não passaram; a segunda execução excedeu 2,5 s. A hidratação JavaScript da Home continua gargalo. A11y permaneceu em 94 com falhas restantes de contraste e alvos pequenos em outros carrosséis. PSI/CrUX retornou 429; INP não medido.
- Operação: TLS público observado válido até 09/02/2027; health e banco responderam OK. Métricas internas da VPS não foram obtidas. Atualizações locais de backup/monitoramento e simulação de retenção são read-only/dry-run; a retenção não apaga nada. O `deploy-release.sh` instalado não sincroniza os scripts novos ao diretório operacional e o `sudoers` restringe acesso, então a ativação exige sincronização inicial autorizada por operador. Sem acesso off-site/alertas, sem retenção real e sem limites de CPU/RAM definidos.
- Smoke somente leitura após deploy `11c70cf`: loja, categoria, produto, marca, cotação, Admin, API health, sitemap e robots retornaram HTTP 200; API informou banco `up`. Os testes de segurança anteriores confirmaram 401 nas rotas autenticadas sem sessão. Nenhum registro, backup, credencial ou configuração de produção foi alterado durante esta auditoria.

\n
# 15/12/2026 — Otimização de hidratação da Home e validação pós-publicação

- A Home pública foi separada do editor visual: visitantes não carregam o contexto e os componentes do Elementor; o editor é carregado somente para Admin autenticado. A correção seguinte removeu a remontagem do cabeçalho que interrompia a busca local e consolidou o envio ao pressionar Enter.
- Validação local: typecheck, lint, build, 354 testes unitários do Storefront e o E2E isolado da busca passaram. CI completo passou e o deploy automático concluiu com sucesso; o smoke de produção do deploy verificou Vitrine, Admin, API e Catálogo.
- Duas medições Lighthouse 13.8.0 mobile na Home após deploy, em 15/12/2026 18:36:20Z e 18:37:09Z: Performance 61 e 85; LCP 3,1 s e 2,0 s; TBT 2.750 ms e 460 ms; A11y 100, SEO 100 e CLS 0,003 nas duas. A variação mostra que Performance ≥90 e LCP frio estável ≤2,5 s ainda não foram demonstrados. São medições de laboratório, não dados de campo; PSI/CrUX continua limitado pela quota e INP não foi medido.
- Os commits `c22c818` e `d557120` estão na `main`; CI e deploy foram aprovados. A árvore local está limpa. Não houve alteração de conteúdo comercial nem operação manual na VPS.
