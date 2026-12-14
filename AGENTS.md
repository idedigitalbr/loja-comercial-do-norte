# AGENTS.md — operação dos agentes

Fonte de decisões: [docs/memory-ai.md](docs/memory-ai.md). Estado macro e evidências: [docs/roadmap.md](docs/roadmap.md). Leia ambos antes de editar; confirme alvo, branch, `git status` e instruções locais. Referência visual: `site-comercial-do-norte-html-referencia/`.

## Limites do projeto

- Next.js + NestJS + PostgreSQL + Prisma; Tailwind/shadcn/ui, Lucide, Turborepo/pnpm e Zod. A branch oficial e padrão de desenvolvimento é a `main`. Admin continua React/Vite. Não replicar o estado antigo como arquitetura final.
- Fase 1: catálogo + cotação, sem cobrança/frete de venda; CTAs “Adicionar à Cotação” e “Enviar Cotação”. Não instalar Medusa, Payload ou TanStack Start, nem criar outro backend.
- Regras comerciais e persistência apenas no NestJS. Preservar módulos legados por feature flags. Nunca inventar conteúdo de cliente, preços ou depoimentos.
- Não commitar segredos. Não criar memória paralela, backups Markdown ou arquivos `*-old.md`. Memória é atualizada nos dois documentos canônicos.

## Política permanente de desenvolvimento (Consolidação na `main`)

Revogada expressamente pelo responsável a burocracia de branches permanentes, dezenas de PRs e refs de reserva `claims/issue-*`.

1. **Branch oficial e exclusiva:** `main`. O estado normal do repositório é apenas `main`.
2. **Desenvolvimento direto:** Codex, Antigravity e outros agentes autorizados trabalham diretamente na `main`. Commits pequenos, descritivos, frequentes e push normal sem force.
3. **Sem branches por padrão:** Não abrir branches para cada issue e não abrir Pull Request por padrão.
4. **Sem branches de reserva:** Fica extinta a criação de branches `claims/issue-*`. O acompanhamento operacional ocorre via GitHub Issues, GitHub Project 3, comentários rastreáveis nas issues e commits na `main`.
5. **Sem worktrees desnecessários:** Não espalhar worktrees no disco nem manter cópias paralelas da mesma implementação.
6. **Exceções técnicas:** Branches temporárias só são permitidas para experimentos arriscados isolados e devem ser integradas na `main` ou descartadas assim que concluídas.
7. **Validação contínua:** Mudanças devem ser validadas localmente com typecheck, lint, testes e build antes de push para preservar a estabilidade da `main` e do CI.

## Protocolo de acompanhamento e Project 3

Quadro único: [Project 3](https://github.com/orgs/idedigitalbr/projects/3), repo `idedigitalbr/loja-comercial-do-norte`. Somente **Tabela, Kanban e Roadmap**; hierarquia nativa **Sprint → Etapa → Tarefa**. Títulos `[ETAPA N] [TIPO] Descrição`. `Tipo` é multisseleção.

1. Consulte a Issue e dependências Blocked by no GitHub Issues / Project 3 antes de iniciar.
2. Identifique ferramenta/operador/modelo confirmado em `scripts/agents/executors.json`. Use `executorId`, não nome genérico.
3. O progresso e encerramento de tarefas são registrados diretamente na Issue correspondente através de comentários estruturados e na atualização de status no Project 3.
4. Não altere infraestrutura, não execute migrations destrutivas (`migrate reset`) e nunca execute restaurações no banco de produção sem autorização explícita.
5. Ao concluir uma entrega: registre commits na `main`, testes executados e status final na Issue, mantendo o histórico limpo e auditável no GitHub.

## Ambiente de produção e continuidade (VPS Hostinger)

- **Projeto local:** `D:\.GITHUB\sistemas\loja-comercial-do-norte` (branch `main`).
- **Repositório GitHub:** `https://github.com/idedigitalbr/loja-comercial-do-norte` (CI ativo em `.github/workflows/ci.yml` e CD automático para a VPS após aprovação do CI na `main` em `.github/workflows/deploy.yml`).
- **Produção:** `https://comercialdonorte.com.br/` (Vitrine principal), `/admin/` (Admin React/Vite), `/api/v1/` (API NestJS) e `/storage/` (mídias persistentes). Domínio alternativo mantido no Caddy: `https://lojacomercialdonorte.suporteide.digital/`.
- **VPS Hostinger (`189.12.124.12`):** arquivos operacionais em `/opt/comercial-do-norte` (espelhados sem segredos em `ops/hostinger/`). Stack Docker `comercial-do-norte` (`storefront`, `api`, `admin`, `postgres`) + `comercial-norte-portainer` (local em `127.0.0.1:9443`), proxy reverso Caddy (`ops/hostinger/Caddyfile.integrated`).
- **Volumes persistentes e segredos na VPS:** banco PostgreSQL no volume Docker `postgres`, mídias em `/opt/comercial-do-norte/storage`, segredos apenas em `/opt/comercial-do-norte/secrets/` (nunca versionados) e backups em `/opt/comercial-do-norte/backups/` (`comercial-norte-backup.timer` diário às 03:30 e `comercial-norte-check-infra.timer` a cada 5 min).
- **Atualização e rollback (CI/CD e VPS):** alterações aprovadas e enviadas para `main` rodam `CI` e disparam automaticamente `.github/workflows/deploy.yml`, que executa `ops/deploy-release.sh` na VPS (backup prévio, build seletivo versionado pelo SHA, `prisma migrate deploy` quando há migrations, health checks e rollback automático para `ops/previous-release.env` em caso de falha). Detalhes em [`ops/hostinger/README.md`](ops/hostinger/README.md). Nunca dar push sem autorização expressa do responsável.
