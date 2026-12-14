# CHECKLIST MASTER OFICIAL — COMERCIAL DO NORTE

**Projeto:** Novo Site / Loja Virtual — Comercial do Norte
**Cliente:** Comercial do Norte (distribuidora de plásticos, descartáveis, embalagens e mercearia)
**Repositório:** [loja-comercial-do-norte](https://github.com/idedigitalbr/loja-comercial-do-norte)
**Escopo vigente (Fase 1):** Catálogo digital + solicitação de cotações online (sem cobrança ou cálculo comercial de frete)
**Estado da `main` / Produção:** `fa75af2` integrada na `main`, CI e deploy automáticos verdes; release `fa75af2` validada em produção.
**Pacotes integrados localmente:** SEO/performance, banco/CRM, backend/LGPD, segurança/cotações, Storefront/Admin e QA. Os commits originais estão registrados no histórico abaixo e os worktrees de origem foram preservados.
**Última atualização:** 14/12/2026, release `fa75af2` validada em produção; inventário comercial e recontagem do checklist ainda pendentes.

> **Regra Permanente de Manutenção:** Este arquivo (`.MD/CHECKLIST.md`) é o **único checklist oficial e permanente do projeto**. Nenhuma frente deve criar checklists concorrentes. Sempre que um agente concluir uma tarefa ou ocorrer publicação relevante, o Orquestrador deve atualizar ou coordenar a atualização deste documento junto com `docs/memory-ai.md` e `docs/roadmap.md`.

**Documentos técnicos de referência (sem duplicação):**
- Contexto e decisões: [`docs/memory-ai.md`](../docs/memory-ai.md)
- Auditoria e evidências cronológicas: [`docs/roadmap.md`](../docs/roadmap.md)
- Operação VPS, CI/CD e rollback: [`ops/hostinger/README.md`](../ops/hostinger/README.md)
- Segurança e LGPD: [`docs/security/threat-model.md`](../docs/security/threat-model.md) e [`docs/security/lgpd-data-map.md`](../docs/security/lgpd-data-map.md)
- Arquitetura SEO (atualmente na branch `feat/seo-performance-comercial-do-norte`): `docs/seo-architecture.md`
- Histórico das etapas anteriores de transição VPS: `.MD/check-temporario/ETAPA-1-OFFLINE-COMERCIAL-DO-NORTE.md` e `.MD/check-temporario/ETAPA-2-ONLINE-VPS-HOSTINGER-COMERCIAL-DO-NORTE.md`

---

## Legenda oficial de status

- [✅] Concluído, validado e publicado quando aplicável.
- [▶️] Em andamento.
- [🟡] Implementado parcialmente ou aguardando integração/publicação.
- [❌] Pendente, ainda não concluído.
- [🔒] Bloqueado por dependência ou acesso externo.
- [⏸️] Adiado por decisão do responsável.
- [➖] Fora do escopo atual.

---

## Resumo executivo e percentual real de conclusão

### Atualização de execução — 14/12/2026

- Integrados na `main` local, sem conflitos, os seis pacotes entregues: `86b6884` (DB/CRM), `bcf68d9` (API/LGPD), `0ae11ab` (segurança), `cbce3f8` (Storefront/Admin), `7c70b0f` (SEO/performance) e `eb66d9d` (QA). A base `627bc5a` já continha a primeira tranche SEO/Caddy; o trabalho original `f471e4a` já era ancestral dessa base.
- Validação da integração: `pnpm typecheck`, `pnpm lint` e CI completos passaram; Admin **19 arquivos / 60 testes**, Storefront **71 arquivos / 351 testes**. A execução local de `pnpm test` foi bloqueada pelo PostgreSQL local ausente, mas o CI passou com PostgreSQL efêmero, migration, testes, backup/restore, E2E e build. Um primeiro deploy falhou antes de conectar por timeout SSH; a tentativa oficial seguinte concluiu com sucesso (runs `49371373331` e `49371663273`).
- Pós-deploy de `1811fef`: Home, `/loja`, `/privacidade`, `/termos`, `/admin/` e `/api/v1/health` retornaram HTTP 200; API informou `status=ok`, `database=up`; cotações sem token retornaram 401; Admin/API mantêm `X-Robots-Tag: noindex, nofollow`; domínio antigo redireciona 308 preservando caminho/query. Teste de layout em browser em 360 e 1440 px: Home/Admin sem overflow horizontal.
- Lighthouse 13.8.0, 14/12/2026 19:25 UTC, produção, modo mobile: Performance **82**, SEO **100**, LCP **3,3 s**, FCP **2,1 s**, TBT **330 ms**, CLS **0**. Melhorou sobre a amostra anterior (72), mas LCP permanece acima de 2,5 s e Performance abaixo de 90; correção residual está em investigação. PSI retornou HTTP 429 por quota zero, então CrUX/dados de campo não foram obtidos. A métrica anterior de **217/381 = 57,0%** é apenas a linha de base pré-deploy; a contagem atual por área ainda precisa ser reconciliada nos 381 itens e não deve ser apresentada como percentual corrente.
- Follow-up local após o smoke: commit `d150a50` em `main` local separa via `next/dynamic` os 11 widgets abaixo da dobra mantendo SSR e tira o skeleton do segundo bloco acima da dobra; SEO Specialist validou typecheck, lint, storefront 351/351 e build em worktree baseada na `main`. Ainda não publicado. A verificação autenticada do Admin em 360 px também encontrou tabelas de produto/categorias/marcas/tags alargando o documento; correção CSS local de contêiner com rolagem horizontal passou Admin 60/60, typecheck, lint e build. Revalidar essas tabelas em produção depois do próximo CI/CD.
- Bloqueios de cliente mantidos: aprovação de dados comerciais e jurídicos, homologação comercial, acesso Google/Search Console/Business Profile e escolha/autorização de serviços externos. NetBird permanece adiado. SMTP de produção segue desligado; os fluxos de recuperação ficam indisponíveis até a configuração real.
- Follow-up de LCP publicado em `d150a50`: Lighthouse mobile em produção (14/12/2026 19:44 UTC) registrou Performance **91**, SEO **100**, LCP **2,0 s**, FCP **2,0 s**, TBT **300 ms** e CLS **0,003**. Uma medição de laboratório atingiu as metas de Performance ≥90 e LCP ≤2,5 s; PSI/CrUX segue sem dado de campo (HTTP 429, quota zero), então isso não é garantia de desempenho real para todos os usuários.
- Responsividade do Admin corrigida no commit `d53b93d`: em 360 px a tela de produtos mantém o documento em 345 px e a tabela grande rola dentro da área própria (908 px), sem alargar a página.
- Correção final `fa75af2`: lista de posts passou a respeitar o limite de 50 itens aceito pela API; CI e deploy passaram e a página autenticada de posts carregou os quatro registros em produção, sem erro de rede observado.
- O inventário comercial e as pendências do cliente estão listados abaixo. Não publicar produtos nem alterar textos/dados legais, comerciais, lojas ou campanhas sem confirmação do responsável. Não foi enviado contato externo.

### Lista simples para confirmação do cliente (não publicar os itens bloqueados)

Fonte do catálogo: `IMPORTADOR-PRODUTOS-IA/produtos para importar/produtos-catalogo-novembro-2026/produtos.json` e `pendencias_reais.csv`, cruzados com sitemap público de produção (**697 publicados de 729; 32 não publicados**). A lista reflete a importação de novembro; confirmar no Admin se houve edição manual posterior. SKU/código abaixo servem para localizar e conferir, não são confirmação comercial.

**Produtos que precisam de revisão (nome — informação a confirmar):**

1. Marmitex ISO Base M-65 Ultra — GTIN com dígito verificador inválido; confirmar código de barras.
2. Marmitex ISO Base M-900/1 Ultra — GTIN inválido; confirmar código de barras.
3. Caixa Térmica 44L Isoeste/Knauf (2) — GTIN inválido; confirmar código de barras.
4. Disco de Pizza Nº18 Ultra — código repetido no PDF e foto compartilhada; confirmar GTIN e foto correta.
5. Garrafa Suco PET Redondo 5L Techplast — GTIN inválido e marca cadastrada como Vip Luvas; confirmar código e marca.
6. Cacheta Nº03 Vipel Cores MIL — 11 SKUs de cores, código fora do padrão/GTIN inválido e foto compartilhada; confirmar códigos e fotos por cor.
7. Cacheta Nº04 Vipel Cores MIL — 12 SKUs, GTIN inválido e foto compartilhada; confirmar códigos e fotos por cor.
8. Cacheta Nº05 Vipel Cores MIL — 12 SKUs, GTIN inválido e foto compartilhada; confirmar códigos e fotos por cor.
9. Cacheta Nº06 Vipel Cores MIL — 12 SKUs, GTIN inválido e foto compartilhada; confirmar códigos e fotos por cor.
10. Saco 50x80 30kg (10) BD I e S Farinha — código repetido e foto compartilhada; confirmar código e foto.
11. Saco 50x80 30kg (12) BD I e S Farinha — código de barras repetido com o item 10; confirmar códigos distintos ou duplicidade.
12. Cobertura Fácil Fracionada ao Leite Sicao 1,01kg — código fora do padrão e repetido; confirmar se difere do item 13.
13. Cobertura Fácil ao Leite Sicao 1,01kg — código fora do padrão e repetido; confirmar código/duplicidade.
14. Copo DESC 250ml Cristalcopo — código repetido; confirmar diferença para o item 15.
15. Copo DESC 250ml Cristalcopo Transparente — código repetido; confirmar diferença para o item 14.
16. Marmitex Nº08 TP Thermoprat — GTIN inválido; confirmar código de barras.
17. Embalagem G-60MA Torta Média BR Galvanotek — código repetido e foto compartilhada; confirmar diferença para o item 18.
18. Embalagem G-60MA Torta Média BR Galvanotek — código repetido e foto compartilhada; confirmar se é duplicata do item 17.
19. Embalagem G-307SF Kit Potes 145ml Galvanotek — conflito de imagem/descrição no PDF entre G-307SF e G-310; confirmar foto e especificação.
20. Embalagem G-697 60ml Pote Molho BR Galvanotek — dimensões suspeitas no PDF; confirmar medidas.
21. Saco 24x38 3kg BD Plasjope MIL (5) — código de barras repetido; confirmar código.
22. Saco 40x55 10kg BD Plasjope MIL — código de barras repetido; confirmar código.
23. Saco 70x100 60kg AD Plasjope Capa MIL (2) — GTIN inválido; confirmar código.
24. Saco 13x25 1/2kg BD Plasjope MIL (20) — código de barras repetido; confirmar código.
25. Saco 15x32 1kg BD Plasjope MIL (10) — código de barras repetido; confirmar código.
26. Saco 21x35 2kg BD Plasjope MIL (8) — código de barras repetido; confirmar código.
27. Saco 24x38 3kg AD Plasjope MIL (20) — código de barras repetido; confirmar código.
28. Embalagem G-37MA Torta Pequena BR Galvanotek — código de barras repetido; confirmar código.
29. Prato Quadrado PR-15 Vermelho Strawplast — foto do produto aparece verde; confirmar foto correta.
30. Prato Quadrado PR-15 Verde Neon — foto do produto aparece vermelha; confirmar foto correta.
31. Garfo SOB Strawplast Color — código de barras repetido; confirmar código.
32. Garfo SOB Strawplast Branco — código de barras repetido e foto compartilhada; confirmar código e foto.

**Banners e configurações demonstrativas:**

- `site.description` contém “ambiente de demonstração”; enviar descrição oficial aprovada.
- Logo configurado em `/storage/uploads/seed-brand/logo.webp` retorna 404; fornecer arquivo oficial para upload. `faviconPath` está vazio; fornecer favicon.
- Instagram está vazio; informar URLs oficiais de Instagram, YouTube e Podcast.
- SMTP e recuperação de senha estão desligados (`smtpConfigured=false`, `passwordResetEnabled=false`). Fornecer remetente/destinatário comercial e configurar SMTP. Seed usa `vendas@comercialdonorte.local`, que não é endereço público válido.
- Banners ativos a confirmar: “Ofertas da semana (demonstração)” (“Preço de atacado para o seu negócio”, CTA `/ofertas`); “Cotação rápida (demonstração)” (“Monte sua lista e receba a cotação”, CTA `/cotacao`); “Tudo em um só lugar (demonstração)” (“Sua festa completa em um só pedido”, CTA `/loja`). Enviar arte/texto oficiais ou autorizar remoção dos marcadores demonstrativos.
- Informações legais ausentes: razão social, CNPJ de matriz/filiais, contato do encarregado/DPO, Política de Privacidade e Termos aprovados juridicamente.

**Seis unidades — validar endereço, CEP completo, telefone fixo, WhatsApp e horário:**

1. Jurunas (Bernardo Sayão): Av. Bernardo Sayão, 2450, Jurunas, Belém/PA; CEP parcial 66030; telefone/WhatsApp (91) 98344-0880; seg–sex 07h30–18h, sáb 07h30–14h. Falta CEP completo e telefone fixo próprio, se houver.
2. Matriz São Brás: Av. Rômulo Maiorana, 115 (antiga 25), São Brás, Belém/PA; CEP divergente/incompleto (66093-635 no site config); tel. (91) 4042-0513; WhatsApp (91) 98344-0880; seg–sex 06h30–18h, sáb 06h30–12h30. Confirmar número (115 ou 115A) e CEP.
3. Filial Mauriti (Pedreira): Tv. Mauriti, 1124, Pedreira, Belém/PA; CEP parcial 66080; tel./WhatsApp (91) 98344-0880; seg–sex 07h–18h, sáb 07h–12h30. Falta CEP completo e telefone fixo próprio, se houver.
4. Filial Guamá: Av. José Bonifácio, 2545, Guamá, Belém/PA; CEP parcial 66065; tel./WhatsApp (91) 98344-0880; seg–sáb 07h–19h. Confirmar CEP, sábado até 19h e telefone fixo.
5. Filial Cidade Nova (Ananindeua): Tv. WE-59, 138, Cidade Nova, Ananindeua/PA; CEP parcial 67133; tel./WhatsApp (91) 98344-0880; seg–sex 07h–19h, sáb 07h–13h. Falta CEP completo e telefone fixo próprio, se houver.
6. Vendas Online & Delivery (Central): Tv. das Mercês, 158, São Brás, Belém/PA; CEP parcial 66090; tel./WhatsApp (91) 98344-0880; seg–sex 08h15–18h, sáb 07h30–12h. Confirmar se é ponto presencial/retirada e CEP completo.

**Posts e eventos ativos de origem `SEED_DEMO` para decisão do cliente:**

- Posts: “Decoração de doces e bolos com chantilly profissional” (sem vídeo); “Caixas de pizza: formatos e respiros que preservam a massa” (YouTube Shorts); “Copos e tampas para açaí e café”; “Embalagens kraft para o seu delivery”. Confirmar quais ficam, autoria oficial e links/vídeos reais.
- Eventos: “Encontro de Empreendedores — Uma História de Sucesso” (31 de agosto, 19h30, Igreja Nova Terra, James Holanda); “Grande Reinauguração Loja Pedreira” (03 de julho, 08h, instrutor ausente); “Workshop de Confeitaria Profissional: Decoração com Chantilly e Bicos” (em breve, 14h–18h, instrutor genérico); “Croquete de Charque com Maionese de Chicória — Pará Trigo 2026” (03/10, 17h, Hangar, Thais Reis); “Doces Finos e Brigadeiros Gourmet para Casamentos e Festas” (18 de novembro, 13h30–17h30, instrutora genérica); “Sobremesas na Taça & Copos da Felicidade: Sucesso de Vendas” (25 de novembro, 14h–18h, instrutor genérico). Confirmar se são reais/futuros, datas com ano, local e instrutores oficiais.

Os dados de banners/posts/eventos/unidades são dados atuais de configuração ou código, não aprovação do cliente. Não publicar alterações comerciais ou jurídicas sem confirmação oficial.

---

### Contagem consolidada das 16 áreas (A até P)

Foram auditados **385 requisitos** distribuídos nas 16 áreas do projeto. Excluindo **1 item** formalmente fora do escopo atual (`[➖]` Merchant Center na Fase 1) e **3 itens** expressamente adiados (`[⏸️]` NetBird, autoridade temática e backlinks), restam **381 itens verificáveis no escopo vigente**.

> **Atenção:** a tabela e os percentuais globais abaixo preservam a medição pré-segunda onda (antes dos commits `86b6884`–`eb66d9d`). Eles são histórico, não o percentual atual após o deploy `1811fef`. Como várias linhas das 16 áreas mudaram de status e algumas dependem de produção/aceite, não publique um novo percentual agregado até reconciliar requisito por requisito, mantendo o universo de 381.

| Área | No escopo | Concluído (`✅`) | Em andamento (`▶️`) | Parcial / Aguardando (`🟡`) | Pendente (`❌`) | Bloqueado (`🔒`) | Percentual (`✅/escopo`) |
|---|---:|---:|---:|---:|---:|---:|---:|
| A. Infraestrutura e VPS | 21 | 18 | 0 | 2 | 1 | 0 | 85,7% |
| B. Domínio e Cloudflare | 13 | 10 | 0 | 3 | 0 | 0 | 76,9% |
| C. GitHub e CI/CD | 20 | 19 | 0 | 1 | 0 | 0 | 95,0% |
| D. Banco de Dados | 15 | 12 | 0 | 3 | 0 | 0 | 80,0% |
| E. Backend e API | 25 | 20 | 0 | 5 | 0 | 0 | 80,0% |
| F. Storefront — Loja Pública | 33 | 22 | 0 | 11 | 0 | 0 | 66,7% |
| G. Painel Administrativo | 26 | 17 | 0 | 8 | 1 | 0 | 65,4% |
| H. Segurança e Sanitização | 54 | 46 | 0 | 7 | 1 | 0 | 85,2% |
| I. SEO Técnico | 35 | 4 | 0 | 30 | 0 | 1 | 11,4% |
| J. Google Ranking e Presença Digital | 14 | 0 | 0 | 5 | 1 | 8 | 0,0% |
| K. Performance e Otimização de Imagens | 34 | 4 | 0 | 27 | 3 | 0 | 11,8% |
| L. Backups e Recuperação | 16 | 9 | 0 | 1 | 5 | 1 | 56,3% |
| M. Monitoramento e Observabilidade | 16 | 5 | 0 | 4 | 7 | 0 | 31,3% |
| N. QA e Homologação | 27 | 16 | 0 | 7 | 4 | 0 | 59,3% |
| O. LGPD e Privacidade | 12 | 2 | 0 | 4 | 2 | 4 | 16,7% |
| P. Documentação e Continuidade | 20 | 13 | 0 | 6 | 1 | 0 | 65,0% |
| **TOTAL NO ESCOPO (linha de base pré-segunda onda)** | **381** | **217** | **0** | **124** | **26** | **14** | **57,0%** |

### Os 4 percentuais globais e método de cálculo

1. **Percentual de implementação do escopo atual:** **73,2%** (`(217 × 1,0 + 124 × 0,5) ÷ 381`). Considera peso total para itens concluídos (`[✅]`) e meio ponto para itens já implementados parcialmente ou prontos em branch local (`[🟡]`). No total, **341 de 381 itens (89,5%)** já têm entrega concluída ou parcial em código/ambiente.
2. **Percentual efetivamente publicado em produção:** **57,0%** (`217 ÷ 381`). Conta apenas o que está comprovadamente ativo e verificado hoje em `https://comercialdonorte.com.br/`. A integração da branch `feat/seo-performance-comercial-do-norte` tem potencial imediato de elevar essa fatia para mais de 71% sem mexer em lógica de negócio.
3. **Percentual validado e homologado:** **44,6%** de base técnica/operacional validada em CI + produção independente de aceite de conteúdo do cliente (`170 ÷ 381`, somando `[✅]` das áreas A, B, C, D, E, H, L, M, N, O e P), sendo **57,0%** validado tecnicamente no ar e **0%** com homologação formal assinada pelo cliente (Etapa 5.1 ainda não executada).
4. **Percentual geral de conclusão (rigoroso):** **57,0%** (`217 ÷ 381` itens `[✅]` no escopo vigente das 16 áreas, excluindo `[➖]` e `[⏸️]`).

---

## CHECKLIST MASTER — 16 ÁREAS DO PROJETO

### A. INFRAESTRUTURA E VPS (18 ✅ · 2 🟡 · 1 ❌ · 1 ⏸️ — 85,7%)

- [✅] VPS Hostinger configurada (`189.12.124.12`, Ubuntu, `/opt/comercial-do-norte`).
- [✅] Sistema operacional preparado (`dev`, `sudo`, Fail2Ban, Caddy, Docker).
- [✅] Docker instalado e configurado (ativo e verificado por `check-infra.sh`).
- [✅] Docker Compose configurado (`ops/hostinger/compose.infra.yaml`, `compose.app.yaml`, `compose.storefront.yaml`, `compose.management.yaml`).
- [✅] Portainer configurado (`comercial-norte-portainer`, `portainer/portainer-ce:lts`).
- [✅] Caddy configurado (`/etc/caddy/Caddyfile`, espelhado em `ops/hostinger/Caddyfile.integrated`).
- [✅] Stack Comercial do Norte organizada (`name: comercial-do-norte`, 4 containers principais).
- [✅] Containers independentes (`postgres`, `api` com usuário `node`, `storefront` com `nextjs`, `admin` com `nginx-unprivileged`).
- [✅] Health checks configurados nos 4 serviços e checados por `check-infra.sh`.
- [✅] Reinicialização automática dos serviços (`restart: unless-stopped`).
- [✅] Redes internas configuradas (`database` com `internal: true` e rede `web`).
- [✅] Volumes persistentes (`postgres`, `./storage`, `portainer`).
- [❌] Controle de recursos (`mem_limit` / `cpus` ainda não definidos nos arquivos Compose).
- [✅] Firewall configurado (portas públicas restritas a 22, 80 e 443 + Fail2Ban ativo).
- [✅] Proteção dos serviços internos (`127.0.0.1:3100/3101/3102/9443`).
- [✅] PostgreSQL sem exposição pública (verificado via `docker port comercial-norte-postgres` vazio).
- [✅] Portainer protegido (escuta apenas `127.0.0.1:9443`).
- [⏸️] NetBird, se previsto (adiado por decisão/acesso na Etapa 2; fora da contagem no escopo atual).
- [🟡] Hardening da infraestrutura (SSH/firewall/containers não-root OK; faltam limites de recursos e restrição opcional de SSH via VPN).
- [🟡] Monitoramento de CPU, RAM e disco (`backup.sh` apenas aborta se houver menos de 10 GiB livres em disco; sem coleta contínua de CPU/RAM).
- [✅] Rotação de logs (Docker `max-size: 10m`, `max-file: 3` + Caddy `roll_size 20MiB`, `roll_keep 7`, `168h`).
- [✅] Organização e manutenção da VPS (`reconcile-release.sh`, `release-files.sha256`, `deploy-release.sh` e timers systemd ativos).

### B. DOMÍNIO E CLOUDFLARE (10 ✅ · 3 🟡 — 76,9%)

- [✅] Domínio oficial configurado (`https://comercialdonorte.com.br/` respondendo HTTP 200 ao vivo em 14/12/2026).
- [✅] DNS correto (resolvendo via Cloudflare para `189.12.124.12`, incluindo CNAME `www`).
- [✅] HTTPS válido (validado ao vivo em raiz, `/admin/`, `/api/v1/health` e `www`).
- [✅] Certificado SSL (Let's Encrypt via Caddy ACME HTTP-01 para raiz e `www`, válido até 14/03/2027).
- [✅] Renovação automática (gerenciada nativamente pelo Caddy).
- [✅] Domínio WWW funcionando (`https://www.comercialdonorte.com.br/` respondendo HTTP 308 para a raiz).
- [✅] Erro 525 resolvido (bloco `www` adicionado ao Caddyfile em 14/12/2026 e validado com proxy Cloudflare ativo).
- [✅] Redirecionamento WWW para domínio principal (`308` preservando caminho e query string `/compras?busca=copo`).
- [✅] Redirecionamento HTTP para HTTPS (`http://comercialdonorte.com.br/` responde HTTP 308 para `https://`).
- [🟡] Domínio canônico correto (em produção, Home está sem `<link rel="canonical">` e produto usa canonical relativa; correção pronta na branch SEO).
- [🟡] Endereço antigo tratado corretamente (`https://lojacomercialdonorte.suporteide.digital/` ainda responde HTTP 200 servindo conteúdo duplicado em vez de redirecionar 308).
- [🟡] Cloudflare configurada (DNS, proxy e regras automáticas de bot no `robots.txt` ativos; ajuste fino de cache/WAF depende de acesso do responsável).
- [✅] Ausência de loops de redirecionamento (testado ao vivo em HTTP/HTTPS/WWW).

### C. GITHUB E CI/CD (19 ✅ · 1 🟡 — 95,0%)

- [✅] Repositório organizado (`idedigitalbr/loja-comercial-do-norte`, política única na `main`).
- [🟡] Código local sincronizado (`main` e `origin/main` ambos em `ca88aaf`, porém existe o worktree `D:\.GITHUB\sistemas\loja-comercial-do-norte-seo` na branch `feat/seo-performance-comercial-do-norte` com 4 commits e 281 arquivos não integrados).
- [✅] Branch `main` atualizada (`ca88aaf` em sincronia com remoto).
- [✅] Alterações dos agentes preservadas (commits de Back, Front, QA, Segurança e Ops integrados na `main`, e trabalho do SEO isolado intacto no worktree).
- [✅] Dockerfiles versionados (`apps/storefront/Dockerfile`, `apps/api/Dockerfile`, `apps/admin/Dockerfile`).
- [✅] Configurações de produção versionadas (`ops/hostinger/*` sem segredos).
- [✅] GitHub Actions CI funcionando (run `49339118965` concluído com `success` em 6m01s).
- [✅] Lint automático (executado no `.github/workflows/ci.yml`).
- [✅] Typecheck automático (typecheck + `typecheck:seed` executados no CI).
- [✅] Testes automatizados (unitários + backup/restore + API E2E + E2E safety + Playwright isolado no CI).
- [✅] Builds automatizados (`pnpm build` de todos os pacotes no CI).
- [✅] Deploy automático na VPS (`.github/workflows/deploy.yml`, run `49340430450` concluído com `success`).
- [✅] Deploy condicionado à aprovação do CI (`workflow_run` exige `conclusion == 'success'` na `main`, PRs não publicam).
- [✅] Backup antes do deploy (`deploy-release.sh` executa `./ops/backup.sh` obrigatoriamente antes de reconstruir).
- [✅] Health checks após o deploy (`check-infra.sh` + validação HTTPS no workflow de deploy).
- [✅] Rollback automático ou procedimento validado (`ops/previous-release.env` + rollback em `deploy-release.sh` + `reconcile-release.sh`).
- [✅] Controle de deploys simultâneos (`concurrency: production-deploy` no GitHub + `flock` em `/opt/comercial-do-norte/ops/deploy.lock`).
- [✅] Identificação da versão publicada (`ops/current-release.env` com `RELEASE_SHA`, `STOREFRONT_TAG`, `API_TAG`, `ADMIN_TAG`).
- [✅] Sincronização GitHub e produção (`ca88aaf` no ar).
- [✅] Processo de atualização documentado (`ops/hostinger/README.md`).

### D. BANCO DE DADOS (12 ✅ · 3 🟡 — 80,0%)

- [✅] PostgreSQL funcionando (`postgres:18` saudável na VPS; `/api/v1/health` retorna `database: up`).
- [✅] Prisma configurado (`prisma/schema.prisma` com 67 models).
- [✅] Banco local migrado (68 tabelas e 7.819 registros transferidos e verificados na VPS; nota: PostgreSQL local da máquina estava desligado nas últimas rodadas QA, com CI validando contra PostgreSQL 17 efêmero).
- [✅] Integridade das tabelas (contagens e schema conferidos na migração e CI).
- [✅] Integridade dos registros (729 produtos, 827 variantes, 65 marcas, 53 categorias, 11 segmentos, 7 tags).
- [✅] Relacionamentos consistentes (vínculo `Quote -> CrmLead`, categorias hierárquicas e variantes).
- [✅] Migrations organizadas (11 migrations versionadas em `prisma/migrations`).
- [🟡] Índices adequados (87 `@@index` e 10 `@@unique` existentes; auditoria apontou 6 índices compostos aditivos ainda não aplicados).
- [🟡] Performance das consultas (gargalo N+1 identificado em `CrmService.listLeads` via `syncOrphanQuotesToLeads` executando consultas por cotação órfã em loop, além de filtros de categoria).
- [✅] Conexões protegidas (rede Docker `internal: true`, sem porta pública exposta, role de aplicação isolada).
- [✅] Persistência (volume Docker `postgres`).
- [✅] Backup automático (`comercial-norte-backup.timer` diário às 03:30 + backup pré-deploy).
- [✅] Restauração validada (validada localmente 67 tabelas, no CI `pnpm test:backup` e em banco QA descartável na VPS).
- [✅] Consistência entre banco e mídias (2.553 arquivos transferidos e conferidos na VPS).
- [🟡] Dados reais preservados (729 produtos reais sem preços inventados, porém 32 produtos continuam em `DRAFT/RED` e configurações/banners em produção ainda exibem textos "(demonstração)").

### E. BACKEND E API (20 ✅ · 5 🟡 — 80,0%)

- [✅] API NestJS online (`https://comercialdonorte.com.br/api/v1/health` retorna HTTP 200).
- [✅] Endpoints públicos funcionando (`/catalog/products`, `/categories`, `/brands`, `/segments`, `/tags`, `/posts`, `/events`, `/site/config`, `/quotes`, `/crm/leads`).
- [✅] Endpoints administrativos funcionando (protegidos por sessão e permissões; retorno `401` para anônimo validado ao vivo).
- [✅] Regras de negócio (Fase 1 catálogo + cotação sem cobrança, idempotência com lock transacional no PostgreSQL).
- [✅] DTOs configurados com `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`).
- [🟡] Validação de dados (DTOs principais e aninhados reforçados em `ca88aaf`; porém `PATCH /account/profile` aceita só 3 campos enquanto o front envia 5, e Atendimento/Trocas da conta não possuem endpoint).
- [🟡] Tratamento de erros (`ApiExceptionFilter` oculta stack traces; ainda restam alguns `throw new Error` internos que geram HTTP 500 genérico em vez de 400/404).
- [✅] Paginação implementada em catálogo, cotações, CRM e pedidos.
- [✅] Filtros implementados e validados por DTO (`CatalogController` e `CrmService`).
- [✅] Busca implementada e protegida contra queries malformadas.
- [✅] Catálogo (servido do PostgreSQL via Prisma).
- [✅] Produtos (ativos filtrados em público; rascunhos isolados).
- [✅] Categorias (hierarquia pai/filho com proteção contra ciclos).
- [✅] Marcas (hierarquia marca/submarca com contagem dinâmica).
- [✅] Segmentos (11 segmentos ativos servidos ao storefront).
- [✅] Cotações (`POST /api/v1/quotes` idempotente, vinculado ao CRM, mascaramento de telefone no GET público).
- [✅] CRM (`CrmService` + token HMAC-SHA256 de sessão pública + ações administrativas).
- [✅] Autenticação (Argon2id, sessões no banco, cookies HttpOnly assinados, handoff atômico).
- [✅] Autorização (`SessionGuard` + `PermissionGuard` RBAC).
- [🟡] Notificações (templates HTML sanitizados e renderer implementados; falta homologar credenciais SMTP reais de produção para disparo de e-mails).
- [✅] Uploads (`AdminMediaController` com limite 10 MiB, Sharp, UUID e bloqueio de SVG; retestado na VPS QA).
- [✅] Health check (`/api/v1/health` verificando status do PostgreSQL).
- [🟡] Logs (`RequestIdInterceptor` e rotação Docker ativos; sem agregador central nem revisão sistemática de logs em runtime).
- [🟡] Performance (N+1 no CRM `listLeads` e sem testes de carga executados).
- [✅] Integração com o banco (Prisma 6 + PostgreSQL 18 validado em produção).

### F. STOREFRONT — LOJA PÚBLICA (22 ✅ · 11 🟡 — 66,7%)

- [✅] Home renderizando com HTTP 200 e 16 seções canônicas (S16 Instagram removida do escopo e S17 com avaliações reais do Google Maps).
- [✅] Cabeçalho publicado e validado após ajuste recente `0188a32` (remoção do botão de orçamento no topo direito e centralização da barra vermelha).
- [🟡] Rodapé (visual OK, mas o link "Termos & Privacidade" aponta para `/loja` por falta das páginas legais).
- [✅] Menu (desktop e mobile com categorias, marcas, segmentos, podcast e atalho Admin para administradores).
- [✅] Busca de produtos (`/loja?q=...` e barra de busca no header).
- [✅] Catálogo (`/loja` e `/compras` retornando HTTP 200 ao vivo).
- [✅] Categorias (`/categoria/[slug]` funcional).
- [✅] Marcas (`/marcas` e `/marca/[slug]` retornando HTTP 200 ao vivo).
- [✅] Segmentos (`/segmentos` e `/segmento/[slug]` retornando HTTP 200 ao vivo, bug 500 corrigido).
- [✅] Página individual de produto (`/produto/[slug]` validada ao vivo com produto real sob cotação).
- [✅] Ofertas (`/ofertas` redireciona 307 para `/loja?oferta=1`, `/mais-vendidos` para `?ordem=mais_vendidos`).
- [✅] Favoritos (`/favoritos` retornando HTTP 200).
- [✅] Cotação (`/cotacao` e `/cotacao/[publicId]` retornando HTTP 200, stepper e envio WhatsApp/API).
- [✅] Blog e dicas (`/posts`, `/post` e `/post/[slug]` ativos).
- [✅] Eventos (`/eventos`, `/evento/[slug]` e `/eventos/workshops/aulas-confeitaria` retornando HTTP 200).
- [🟡] Login (`/login` funciona com API real sem botões DEV em produção, mas "Esqueci minha senha" e o CAPTCHA são simulados no cliente com `setTimeout`).
- [✅] Cadastro (integrado com `/api/v1/auth/register` e rate limit).
- [🟡] Área do cliente (`AuthProvider.updateProfile` não verifica `response.ok` e finge salvar e-mail/documento/nascimento não aceitos pelo backend; `/conta/atendimento` e `/conta/trocas` são simulados sem chamar API).
- [✅] Chat (Nort flutuante integrado ao CRM com token Bearer HMAC-SHA256 e seleção de loja).
- [✅] WhatsApp (links pré-preenchidos por loja no chat e na confirmação de cotação).
- [🟡] Informações das lojas (6 unidades cadastradas em `stores-data.ts`, aguardando validação oficial dos dados com o cliente).
- [🟡] Localização (CEP manual e detecção funcionam; remoção do prompt automático de GPS no carregamento está pronta apenas na branch SEO).
- [🟡] Responsividade mobile (storefront funciona, mas modal do chat fica estreito em 360px e faltam testes finais em aparelhos reais).
- [✅] Responsividade desktop (testada e publicada).
- [🟡] Estados de carregamento (skeletons presentes nos widgets, mas 0 arquivos `loading.tsx` nas rotas Next.js).
- [✅] Skeletons (implementados na Home e listagens com preservação de CLS).
- [✅] Estados vazios (tratados em busca, favoritos, cotação e listagens).
- [✅] Mensagens de erro (`error.tsx`, `not-found.tsx` e alertas de formulário).
- [🟡] Links (navegação principal OK; exceções: "Termos & Privacidade" aponta para `/loja` e rota curta `/workshops` responde 404).
- [🟡] Imagens (fotos de produtos em `/storage/` servidas em WebP 200 OK; otimização pesada de `-111,72 MB` dos assets públicos está apenas na branch SEO).
- [✅] Navegação (fluxos principais do usuário testados em E2E isolado).
- [🟡] Acessibilidade (540 ocorrências `aria-*` no código; faltam `<h1>` na Home de produção atual que está na branch SEO e auditoria formal WCAG).
- [🟡] Identidade visual (azul e vermelho aplicados; faltam remoção de textos "(demonstração)" em produção e refinamento final Etapa 4.1).

### G. PAINEL ADMINISTRATIVO (17 ✅ · 8 🟡 · 1 ❌ — 65,4%)

- [✅] Login administrativo (`/admin/` carregando HTTP 200, login com conta `idedigitalbr@gmail.com` validado ao vivo).
- [🟡] Dashboard (estrutura pronta; KPIs da visão geral ainda usam rótulos de pedidos/pagamento da base anterior).
- [✅] Gestão de produtos (`ProductListPage`, `ProductEditorPage`, `ProductForm` com DOMPurify e semáforo de auditoria).
- [✅] Gestão de categorias (`CategoriesPage` com árvore e edição).
- [✅] Gestão de marcas (`BrandsPage` e `BrandEditorPage` com submarcas).
- [✅] Gestão de tags (`TagsPage`).
- [🟡] Gestão de segmentos (segmentos podem ser vinculados na ficha do produto, mas não há tela dedicada no menu lateral para criar/editar segmentos).
- [✅] Gestão de imagens (upload na ficha de produto e banners via `AdminMediaController`).
- [🟡] Gestão de banners (`HomeBannersPage` funciona, mas o botão "Abrir Editor Visual" cai no fallback `http://localhost:3001/?editor=1` em produção porque `VITE_STOREFRONT_URL` não é passado no `apps/admin/Dockerfile`).
- [🟡] Configuração da Home (editor visual in-place na vitrine funciona, dependente do link acima quando aberto a partir do Admin publicado).
- [✅] Gestão de posts (`PostListPage`, `PostEditorPage`, `PostCategoriesPage`).
- [✅] Gestão de eventos (`EventListPage`, `EventEditorPage`).
- [✅] CRM (`CRMPage` unificada com Kanban, Lista, filtros, drag-and-drop, chat e cotações).
- [✅] Gestão de cotações (integrada ao CRM com rotas `/admin/cotacoes` redirecionadas).
- [❌] Gestão de usuários (não existe página administrativa para listar/criar/gerir administradores; apenas `Clientes` existe no shell).
- [🟡] Permissões (RBAC e 10 permissões funcionam no backend, sem interface administrativa de gestão de papéis).
- [🟡] Notificações (templates HTML/texto configuráveis e sanitizados em `SettingsPage`, mas envio SMTP real em produção não homologado).
- [✅] Configurações gerais (`SettingsPage` persistindo dados do site e integrações).
- [✅] Relatórios existentes (`ReportsPage` com filtros e exportação endurecida em `ca88aaf`).
- [✅] Upload de arquivos (validado na VPS QA com login 201, upload 201 e leitura WebP 200).
- [✅] Publicação de conteúdos (status `ACTIVE`/`DRAFT` funcionando para catálogo, posts e eventos).
- [✅] Persistência (integrada ao PostgreSQL via `/api/v1/admin/*`).
- [🟡] Validação de formulários (DOMPurify e sanitização ativos, mas faltam `maxLength` visíveis em vários inputs de posts, eventos, CRM e estoque).
- [✅] Tratamento de erros (mensagens amigáveis nos editores e login).
- [🟡] Fluxos de edição (funcionais no desktop; 7 tabelas e modal de cotações sem rolagem horizontal confortável no mobile).
- [✅] Consistência com a loja pública (ambos consomem o mesmo banco e `SiteConfiguration`).

### H. SEGURANÇA E SANITIZAÇÃO (46 ✅ · 7 🟡 · 1 ❌ — 85,2%)

#### Controles gerais (32 ✅ · 6 🟡)

- [🟡] Sanitização de todos os formulários públicos (principais formulários cobertos por `cbc132e`/`277fc6d`/`ca88aaf`; auditoria campo a campo exaustiva não foi concluída para cada controle secundário).
- [🟡] Sanitização de formulários administrativos (produtos, posts, eventos, configurações e templates sanitizados; sem matriz campo a campo de 100% das telas Admin).
- [🟡] Validação no frontend (validações principais ativas; faltam `maxLength` em telas do Admin, validação algorítmica de CPF/CNPJ e checagem de `response.ok` em `updateProfile`).
- [✅] Validação no backend (`ValidationPipe` global + DTOs + `ca88aaf` para endereços aninhados, treinos, cupons, estoque e relatórios).
- [✅] Limites de tamanho (`MaxLength`, `ArrayMaxSize`, limites numéricos e teto de upload 10 MiB).
- [✅] Validação de e-mails (`IsEmail` + normalização minúscula no backend e regex no front).
- [✅] Validação de telefones (`IsValidPhone` no backend e máscaras BR no front).
- [✅] Validação de URLs (`IsSafeUrl` no back e `isSafeFormUrl` no front bloqueando `javascript:`, `data:`, `vbscript:`, `file:` e protocol-relative).
- [✅] Sanitização de HTML rico (`sanitize-html` no servidor para produtos, posts e templates de e-mail em `ca88aaf`).
- [✅] DOMPurify implementado no editor de produtos do Admin (`apps/admin/src/utils/html-sanitizer.ts`, `659259e`).
- [✅] Proteção contra XSS (escape React, `SanitizeText`, `sanitize-html`, DOMPurify e `sandbox=""` na prévia de template).
- [✅] Proteção contra SQL Injection (consultas parametrizadas via Prisma ORM + teste em `forms-security.spec.ts`).
- [✅] Proteção contra CSRF (`createCsrfOriginMiddleware` validando `Origin` contra origens autorizadas).
- [🟡] Proteção contra SSRF (`IsSafeUrl` restringe protocolos, mas não há auditoria formal de bloqueio de IPs internos para chamadas externas).
- [🟡] Proteção contra IDOR (pedidos, conta e sessões CRM protegidos por dono/token; pendente apenas decisão sobre token dedicado em `GET /quotes/:publicId`).
- [✅] Proteção contra Open Redirect (`sanitizeRedirectPath` + `isSafeRelativePath` no login).
- [✅] Proteção contra Path Traversal (`storage-path.ts`, UUID de diretório no upload e bloqueio em `isSafeUrl`).
- [✅] Proteção contra abuso de APIs (rate limit em endpoints críticos, limites de paginação e `forbidNonWhitelisted`).
- [✅] Proteção de uploads (10 MiB, extensão/MIME, decodificação e regravação em WebP pelo Sharp, rejeição de SVG).
- [✅] Validação binária de imagens (Sharp processa os bytes reais antes de salvar).
- [✅] Rate limiting (`PublicRateLimitGuard` com suporte a Redis/memória e IP real via `TRUST_PROXY`).
- [✅] Rate limit na alteração de senha (`PATCH /api/v1/account/password` limitado a 5 tentativas/minuto/IP em `2f58653`).
- [✅] Proteção de login (Argon2id + rate limit em `check-email`, `login` e `register`).
- [✅] Proteção de sessões (refresh indexado por HMAC no banco, expiração, logout e revogação).
- [✅] Cookies seguros (`HttpOnly`, `Secure`, `SameSite=Lax` em produção e assinatura com `COOKIE_SECRET`).
- [✅] RBAC (papéis `ADMIN`/`CUSTOMER` + granularidade de permissões).
- [✅] Permissões administrativas (`SessionGuard` + `PermissionGuard` nas rotas `/api/v1/admin/*`).
- [✅] Headers de segurança (`X-Content-Type-Options`, `Referrer-Policy`, `HSTS`, `X-Frame-Options` em Caddy/Next/Admin/API).
- [🟡] CSP (Caddy/Next/Admin enviam `frame-ancestors`; Admin e Storefront ainda não definem `script-src` restrito).
- [✅] Proteção contra clickjacking (`X-Frame-Options: DENY` no Admin, `SAMEORIGIN` no Storefront e `frame-ancestors`).
- [✅] Headers específicos do Admin (`Content-Security-Policy: frame-ancestors 'none'`, `X-Frame-Options: DENY` e `Permissions-Policy` verificados ao vivo em `/admin/`).
- [✅] Helmet ativo no NestJS (`apps/api/src/main.ts`).
- [✅] CORS configurado com allowlist exata (`APP_ORIGIN`, `ADMIN_ORIGIN`) e credenciais controladas.
- [✅] Contas DEV protegidas (senhas trocadas em produção, sessões antigas revogadas, credenciais removidas da interface pública).
- [✅] Ausência de credenciais de teste no build público (verificado em `auth-flow-card.tsx` com `NODE_ENV === 'development'`).
- [✅] Auditoria de dependências (`pnpm audit --prod` sem vulnerabilidades conhecidas).
- [✅] Segurança dos containers (usuários não-root nos containers de runtime, sem Docker socket nas apps de negócio).
- [✅] Proteção do banco (sem porta pública, rede interna isolada, sem segredos no Git).

#### Pendências de segurança identificadas recentemente (14 ✅ · 1 🟡 · 1 ❌)

- [✅] Correção da vulnerabilidade de leitura de sessões públicas do CRM (`2f58653`, `c69ff6b`).
- [✅] Token seguro de sessão do CRM (HMAC-SHA256 vinculado ao `publicId` com expiração de 30 dias e fallback compatível com `COOKIE_SECRET >= 16`).
- [✅] Integração do token entre frontend e backend (Bearer no `GET`, token no JSON do `POST`, `nort-chat-floating.tsx`).
- [✅] Proteção de leitura e escrita do histórico (POST só atualiza lead existente se o token validar; caso contrário cria novo UUID).
- [✅] Tratamento seguro das sessões antigas (sessão antiga sem token não lê nem sobrescreve lead existente).
- [✅] Proteção contra tokens inválidos e expirados (comparação timing-safe e retorno vazio sem vazar dados).
- [✅] Rate limit específico de alteração de senha (`5/min/IP` em `account.controller.ts`).
- [✅] Headers de segurança do Admin (`apps/admin/nginx.conf` aplicado e conferido ao vivo em `https://comercialdonorte.com.br/admin/`).
- [❌] Avaliação de token dedicado para consultas públicas de cotação (`GET /api/v1/quotes/:publicId` segue acessível apenas pelo ID público + telefone mascarado, sem token assinado dedicado ou dispensa formal).
- [🟡] Verificação das contas DEV existentes (protegidas em produção e fora do build público, porém as constantes de exemplo seguem no código-fonte de `auth-flow-card.tsx` para modo desenvolvimento).
- [✅] Testes integrados dessas correções (`crm-session-security.spec.ts`, `crm.controller.spec.ts`, `account-rate-limit.spec.ts`, `input-boundaries.spec.ts`, `email-renderer.spec.ts` + E2E no CI).
- [✅] Commit (`2f58653`, `a66e70d`, `c69ff6b`, `ca88aaf`).
- [✅] Push (`origin/main` atualizado até `ca88aaf`).
- [✅] CI (run `49339118965` verde).
- [✅] Deploy (run `49340430450` verde).
- [✅] Validação em produção (verificada ao vivo em `https://comercialdonorte.com.br/`).

### I. SEO TÉCNICO (4 ✅ · 30 🟡 · 1 🔒 — 11,4%)

> **Observação crítica de estado real:** A Fase 2 do SEO Specialist está concluída e testada na branch isolada `feat/seo-performance-comercial-do-norte` (`f471e4a`), mas **ainda não foi integrada na `main` nem publicada em produção**. Em produção hoje (`ca88aaf`), a Home não possui tags Open Graph, Twitter Card, canonical, JSON-LD nem `<h1>`, `/manifest.webmanifest` dá 404, o `sitemap.xml` inclui `/cotacao` e não inclui posts/eventos, e o Admin não envia `X-Robots-Tag`.

- [✅] Agente SEO Specialist global criado (`seo-specialist`, ativo e configurado).
- [✅] Auditoria SEO realizada (Fase 1 e Fase 2 documentadas em `docs/seo-architecture.md` na branch SEO).
- [🟡] Favicon oficial (produção responde `/favicon.ico` 200, mas Admin sem favicon e metadados completos de ícones estão só na branch SEO).
- [🟡] Identidade visual nos mecanismos de busca (metadados padronizados apenas na branch SEO).
- [🟡] Title (em produção, `/compras` e Home repetem título padrão; template único `%s | Comercial do Norte` está na branch SEO).
- [🟡] Meta description (descrição limpa sem HTML implementada apenas na branch SEO).
- [🟡] Canonical (ausente na Home em produção e relativa no produto; canonical absoluta está na branch SEO).
- [🟡] Open Graph (0 tags na Home em produção; completo na branch SEO).
- [🟡] Twitter Cards (0 tags na Home em produção; completo na branch SEO).
- [🟡] Apple Touch Icon (ausente no HTML em produção; adicionado na branch SEO).
- [🟡] Manifest (`/manifest.webmanifest` retorna HTTP 404 em produção; `app/manifest.ts` pronto na branch SEO).
- [🟡] Robots.txt (`robots.txt` existe em prod com regra Cloudflare + Next, mas `/compras` e `/api/` só são bloqueados na versão da branch SEO).
- [🟡] Sitemap.xml (produção lista 835 URLs incluindo `/cotacao` indevidamente e 0 `/post/` ou `/evento/`; correção pronta na branch SEO).
- [🟡] Indexação da Home (estrutura completa com 1 `<h1>` semântico e tags está na branch SEO).
- [🟡] Indexação do catálogo (padrão `/compras` noindex e `/loja` canônico pronto na branch SEO).
- [🟡] Indexação de produtos (metadados + canonical absoluta prontos na branch SEO).
- [🟡] Indexação de categorias (metadados + JSON-LD na branch SEO).
- [🟡] Indexação de marcas (metadados + JSON-LD na branch SEO).
- [🟡] Indexação de posts (metadados + inclusão no sitemap apenas na branch SEO).
- [🟡] Indexação de eventos (metadados + inclusão no sitemap apenas na branch SEO).
- [✅] URLs amigáveis (slugs semânticos ativos em catálogo, marcas, categorias, segmentos, posts e eventos).
- [🟡] Alt text (presente nos principais componentes e checado no E2E SEO da branch isolada, ainda sem publicação).
- [🟡] Headings (`<h1>` na página de produto existe em prod; `<h1>` semântico da Home está apenas na branch SEO).
- [🟡] Breadcrumbs (`BreadcrumbList` JSON-LD pronto apenas na branch SEO).
- [✅] Links internos (menu, rodapé, carrosséis e relacionados interligados em produção).
- [🟡] Dados estruturados (0 scripts JSON-LD na produção atual; módulo `apps/storefront/lib/seo/` na branch SEO).
- [🟡] JSON-LD (implementado na branch SEO para Storefront).
- [🟡] Organization Schema (implementado na branch SEO sem inventar CNPJ/endereço).
- [🟡] Product Schema (implementado na branch SEO com `offers` apenas quando há preço fixo real).
- [🟡] Article Schema (implementado na branch SEO).
- [🟡] Event Schema (implementado na branch SEO condicionado a `eventDate` ISO real).
- [🔒] LocalBusiness, quando aplicável (bloqueado por falta de confirmação oficial de CNPJ, endereço padrão e horários pelo cliente).
- [🟡] Admin e API fora da indexação (`noindex` no `index.html` do Admin e `X-Robots-Tag` no Caddyfile apenas na branch SEO; `robots.txt` já bloqueia `/admin`).
- [🟡] Ausência de referências a localhost (HTML atual limpo, mas fallback `localhost:3001` segue em `robots.ts`/`sitemap.ts` da `main`; corrigido na branch SEO).
- [🟡] Ausência de domínios temporários incorretos (`lojacomercialdonorte.suporteide.digital` ainda serve HTTP 200 sem redirect no Caddy).

### J. GOOGLE RANKING E PRESENÇA DIGITAL (0 ✅ · 5 🟡 · 1 ❌ · 8 🔒 · 2 ⏸️ · 1 ➖ — 0,0%)

> Resultados de posição no Google dependem do buscador, tempo de rastreamento e concorrência; este bloco separa preparo técnico de ações externas.

- [🟡] Pesquisa de palavras-chave (clusters iniciais por categoria/segmento/produto em `docs/seo-architecture.md` na branch SEO).
- [❌] Análise de concorrentes (nenhum estudo formal de SERP/concorrentes documentado).
- [🟡] Estratégia de posicionamento orgânico (diretrizes White Hat documentadas na branch SEO).
- [🔒] SEO local (depende de confirmação oficial de NAP das 6 unidades e Google Business Profile).
- [🔒] Google Business Profile (depende de acesso/gestão da conta do cliente).
- [🔒] Google Search Console (depende de conta Google do responsável/cliente para criar propriedade).
- [🔒] Propriedade do domínio verificada (variável `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` prevista na branch SEO; aguardando token).
- [🔒] Sitemap enviado ao Google (depende da publicação da branch SEO e verificação no Search Console).
- [🔒] Indexação monitorada (depende do Search Console ativo pós-publicação).
- [🟡] Páginas estratégicas (segmentos, marcas, categorias, posts e eventos implementados; aguardam pacote SEO em produção).
- [🟡] Estratégia de conteúdo (`Explica Aí Nort` estruturado; aguarda validação de pauta e publicação SEO).
- [⏸️] Autoridade temática (trabalho contínuo pós-lançamento).
- [⏸️] Backlinks legítimos (trabalho contínuo off-page pós-lançamento).
- [🔒] Monitoramento de posicionamento (depende do Search Console).
- [🔒] Google Analytics, quando autorizado (depende de decisão do responsável, ID GA4 e adequação LGPD/cookies).
- [➖] Merchant Center, quando aplicável (fora da Fase 1 sem preço fixo/checkout na maioria do catálogo).
- [🟡] Estratégia de conversão orgânica (fluxo catálogo → cotação/WhatsApp pronto, aguardando publicação do pacote SEO).

### K. PERFORMANCE E OTIMIZAÇÃO DE IMAGENS (4 ✅ · 27 🟡 · 3 ❌ — 11,8%)

> As otimizações abaixo foram medidas pelo SEO Specialist na branch `feat/seo-performance-comercial-do-norte` (**-111,72 MB / -84,8% nas imagens de `public/assets`**, **-17,8 MB em vídeos**, **-48% nas 6 fontes WOFF2** e **SEO Lighthouse 100 local**), mas **ainda não foram publicadas em produção**, e o **LCP mobile da Home permanece oficialmente pendente de validação real**.

- [✅] Inventário de imagens (realizado e registrado em `docs/seo-architecture.md` com backup fora do Git).
- [🟡] Compressão de imagens (210 imagens comprimidas de 105,53 MB para 18,13 MB apenas na branch SEO).
- [🟡] WebP (fotos de produto em produção já usam WebP; configuração de runtime `next/image` WebP/AVIF aprimorada na branch SEO).
- [🟡] AVIF (`images.formats: ['image/avif', 'image/webp']` e `sharp` no container apenas na branch SEO).
- [🟡] Sharp (`sharp` para uploads já ativo na API; dependência e cópia no standalone do Storefront estão apenas na branch SEO).
- [🟡] Next.js Image (heroes convertidos para `<Image>` com `fill`/`sizes` apenas na branch SEO; ainda há usos intencionais de `unoptimized` em `/storage`).
- [🟡] Otimização de banners (pronta apenas na branch SEO).
- [✅] Otimização das imagens de produtos (729 produtos em produção já possuem variantes WebP 480/960/1440 em `/storage/uploads/`).
- [🟡] Otimização dos arquivos existentes (`public/assets` reduzida de 131,74 MB para 20,02 MB — economia confirmada de 111,72 MB / 84,8% na branch SEO, fora de produção).
- [🟡] Variantes responsivas (produtos têm 480/960/1440; `deviceSizes` e `sizes` de banners estão apenas na branch SEO).
- [🟡] Srcset (gerado pelo `next/image` nos banners na branch SEO).
- [🟡] Sizes (configurado nos heros/carrosséis na branch SEO).
- [🟡] Lazy loading (imagens abaixo da dobra ajustadas na branch SEO).
- [🟡] Priorização da imagem LCP (`priority` e `fetchPriority="high"` no 1º slide do hero apenas na branch SEO).
- [🟡] Otimização de vídeos (`nort-intro.mp4` de 18,6 MB removido e referências migradas para `.webm`/`.mp4` comprimido, -17,8 MB, apenas na branch SEO).
- [🟡] Otimização de fontes (6 pesos Lufga em WOFF2 de 413 KB para 216 KB na branch SEO; `design-system.css` ainda não ligado ao app).
- [🟡] WOFF2 (gerados na branch SEO, fora de produção).
- [🟡] Otimização de JavaScript (editor Elementor movido para `next/dynamic` e fim do prompt automático de GPS na branch SEO).
- [🟡] Otimização de CSS (ajustes de fontes apenas na branch SEO; CSS manual + Tailwind coexistem).
- [🟡] Redução de bundles (chunk do Admin dividido na `main`; redução do bundle público do Storefront está na branch SEO).
- [🟡] Code splitting (Admin separado; `next/dynamic` do Elementor está na branch SEO).
- [🟡] Cache (política `max-age=86400` em `/assets/*` e `/storage/*` no Next e `Caddyfile.integrated` está apenas na branch SEO).
- [✅] Compressão HTTP (`encode zstd gzip` ativo no Caddy em produção).
- [🟡] Redução do peso total das páginas (Home caiu de ~19 MB em produção para ~2,46 MB em lab local na branch SEO; não publicado).
- [🟡] Otimização mobile (notas em lab subiram em `/loja` 70→89, Home caiu 63→59 em lab; não publicado).
- [🟡] Otimização desktop (Home subiu 72→85/89 em lab na branch SEO; não publicado).
- [❌] LCP (LCP mobile da Home piorou de 2,8 s em produção para 5,9 s / 2,3 s em medições locais conflitantes; validação definitiva em produção após deploy segue pendente).
- [🟡] INP (TBT em desktop caiu para 0–20 ms em lab; sem medição real de campo/CrUX).
- [✅] CLS (medido entre `0,001` e `0,006`, bem dentro da meta `< 0,1`).
- [🟡] Lighthouse (executado pelo SEO Specialist com SEO 100 em lab local; precisa reexecução após publicar em produção).
- [❌] PageSpeed Insights (não validado contra produção após otimizações SEO).
- [🟡] Comparação antes/depois (registrada em `docs/seo-architecture.md` entre produção antiga e build local SEO; falta comparação produção vs produção).
- [🟡] Testes de regressão de performance (`seo.spec.ts` com teto de peso <= 40 MB e `seo-and-performance.e2e.ts` existem apenas na branch SEO).
- [❌] Otimizações publicadas em produção (branch `feat/seo-performance-comercial-do-norte` ainda não integrada nem publicada).

### L. BACKUPS E RECUPERAÇÃO (9 ✅ · 1 🟡 · 5 ❌ · 1 🔒 — 56,3%)

- [✅] Backup PostgreSQL (`backup.sh` executa `pg_dump --format=custom` + `pg_restore --list`).
- [✅] Backup de mídias (`uploads.tar.gz` + verificação `tar -tzf`).
- [✅] Backup de uploads (`./storage/uploads` incluído no `backup.sh`).
- [❌] Backup de configurações (`secrets/` e `/etc/caddy/Caddyfile` não são arquivados automaticamente pelo `backup.sh`).
- [✅] Backup automático diário (`comercial-norte-backup.timer` às 03:30 + backup obrigatório em `deploy-release.sh`).
- [❌] Monitoramento dos backups (sem alerta ou aviso em caso de falha do timer diário).
- [❌] Retenção (sem script automático de rotação/expurgo de backups antigos na VPS).
- [✅] Verificação de integridade (`sha256sum -c SHA256SUMS` e validação de TOC no `backup.sh`).
- [🔒] Backup externo (Cloudflare R2 / S3 depende de escolha de provedor e autorização do responsável).
- [✅] Teste de restauração (validado localmente, no CI e em banco QA na VPS).
- [🟡] Recuperação de desastre (funciona para falhas locais na VPS, mas vulnerável à perda do servidor único enquanto não houver backup externo).
- [✅] Rollback da aplicação (implementado e documentado em `deploy-release.sh` e `ops/hostinger/README.md`).
- [✅] Recuperação de arquivos (procedimento de extração de `uploads.tar.gz` validado).
- [✅] Documentação de recuperação (registrada em `ops/hostinger/README.md`).
- [❌] RPO definido (sem meta formal documentada).
- [❌] RTO definido (sem meta formal documentada).

### M. MONITORAMENTO E OBSERVABILIDADE (5 ✅ · 4 🟡 · 7 ❌ — 31,3%)

- [🟡] Monitoramento de disponibilidade (`comercial-norte-check-infra.timer` roda `check-infra.sh` localmente a cada 5 min, sem monitor externo/uptime).
- [✅] Monitoramento da API (`/api/v1/health` verificado a cada 5 min + healthcheck Docker).
- [✅] Monitoramento PostgreSQL (`pg_isready` + verificação `database == "up"` via API).
- [✅] Monitoramento dos containers (`check-infra.sh` valida estado `healthy` dos 4 containers + Portainer local).
- [❌] Monitoramento de CPU (nenhuma coleta histórica ou métrica automatizada configurada).
- [❌] Monitoramento de RAM (nenhuma coleta histórica ou métrica automatizada configurada).
- [🟡] Monitoramento de disco (apenas trava de >10 GiB livres durante backup, sem percentual contínuo).
- [🟡] Monitoramento de certificados SSL (renovação automática Caddy ativa, sem alerta preventivo de expiração).
- [❌] Monitoramento de erros (sem ferramenta como Sentry ou agregação de exceções 5xx).
- [✅] Logs (logs estruturados de API com `requestId`, logs de acesso Caddy e containers Docker).
- [✅] Rotação de logs (configurada em todos os containers e Caddy).
- [❌] Alertas de indisponibilidade (sem envio para Telegram, WhatsApp, Discord ou e-mail).
- [❌] Alertas de falhas (sem notificação automática quando cron ou serviço falha).
- [❌] Alertas de backup (sem notificação de falha no backup das 03:30).
- [❌] Alertas de armazenamento (sem alerta de uso alto de disco).
- [🟡] Monitoramento de performance (`WebVitalsReporter` registra métricas apenas em memória do navegador `window.__cnWebVitals` sem envio para backend).

### N. QA E HOMOLOGAÇÃO (16 ✅ · 7 🟡 · 4 ❌ — 59,3%)

- [✅] Testes unitários (Vitest em Storefront, Admin, API e Packages aprovados no CI).
- [✅] Testes de integração (executados no CI com PostgreSQL 17 efêmero).
- [✅] Testes E2E (Playwright isolado 10/10 + API E2E 7 arquivos / 27 testes no CI).
- [✅] Testes de API (`forms-security.spec.ts`, `crm-session-security.spec.ts`, `input-boundaries.spec.ts` e suítes de módulos).
- [✅] Testes de frontend (67 specs no Storefront na `main` + 2 novas na branch SEO).
- [✅] Testes do Admin (18 arquivos de teste aprovados).
- [✅] Testes PostgreSQL (idempotência concorrente, backup/restore e API E2E no CI).
- [🟡] Testes de segurança (`forms-security.spec.ts` tem boa cobertura de payload, mas substitui guards reais e usa mock em CRM; cobertura real do CRM está em `crm-session-security.spec.ts`).
- [✅] Testes de sanitização (`input-sanitization.spec.ts`, `html-sanitizer.spec.ts`, `product-form.spec.tsx`, `email-renderer.spec.ts`).
- [✅] Testes de autenticação (login, logout, 401/403, refresh e handoff validados).
- [🟡] Testes de permissões (testes de wiring e smoke 401/403; falta matriz automatizada completa de todos os endpoints × papéis).
- [✅] Testes de CRM (`crm-session-security.spec.ts`, `crm.controller.spec.ts`, `crm.service.spec.ts` aprovados).
- [✅] Testes de cotação (idempotência, criação, máscara de telefone e página de confirmação validados).
- [✅] Testes de uploads (validação de SVG bloqueado, tamanho, storage e reteste real na VPS QA).
- [✅] Testes de persistência (dados e arquivos preservados entre deploys e backups).
- [✅] Testes de backup (`pnpm test:backup` no CI e verificação manual na VPS).
- [✅] Testes de recuperação (restore validado em banco descartável e QA na VPS).
- [🟡] Testes de rollback (`reconcile-release.sh` validado; falta ensaio controlado de falha automática em `deploy-release.sh`).
- [🟡] Testes de SEO (`seo.spec.ts`, `robots-sitemap.spec.ts` e `seo-and-performance.e2e.ts` aprovados na branch SEO, ainda fora da `main`).
- [🟡] Testes de performance (medições Lighthouse apenas em lab na branch SEO; sem validação em produção).
- [❌] Testes mobile (pendentes correções nas 7 tabelas do Admin e modal do chat em 360px + bateria em dispositivos reais).
- [🟡] Testes desktop (fluxos principais validados no CI/E2E; falta homologação final).
- [❌] Testes de acessibilidade (sem auditoria formal automatizada ou por leitor de tela).
- [❌] Testes de carga em ambiente isolado (não executados).
- [✅] Testes de regressão (executados a cada push pelo `.github/workflows/ci.yml`).
- [❌] Homologação dos fluxos essenciais (validação de ponta a ponta com equipe comercial/cliente não realizada).
- [🟡] Validação final em produção (health checks, rotas e segurança ao vivo OK; validação final só após integrar SEO e dados reais).

### O. LGPD E PRIVACIDADE (2 ✅ · 4 🟡 · 2 ❌ · 4 🔒 — 16,7%)

- [🔒] Política de privacidade (rota `/privacidade` não existe; depende de razão social, CNPJ, DPO e texto aprovado pelo cliente).
- [🔒] Termos de uso (rota `/termos` não existe; rodapé redireciona hoje para `/loja`; depende de aprovação jurídica/cliente).
- [❌] Política de cookies (não existe página nem aviso de consentimento/preferências).
- [🟡] Tratamento de dados pessoais (mapeado em `docs/security/lgpd-data-map.md`, ainda sem revisão jurídica final).
- [✅] Proteção dos dados de clientes (criptografia em trânsito, senhas Argon2id, telefone mascarado em rotas públicas e banco privado).
- [✅] Controle de permissões (acesso administrativo restrito por RBAC e sessão).
- [❌] Consentimento, quando aplicável (campo `consentJson` existe no banco, sem interface de captura ativa no fluxo).
- [🔒] Retenção de dados (prazos formais dependem de definição jurídica e do cliente).
- [🟡] Direitos dos titulares (`PrivacyService.anonymizeCustomer` já existe no backend, mas está órfão sem rota HTTP nem botão na conta).
- [🟡] Procedimentos de exclusão e anonimização (serviço pronto e testado em unitário; falta exposição segura na API e UI em `/conta`).
- [🔒] Integração com ferramentas de analytics (bloqueada até aprovação do responsável e adequação de consentimento).
- [🟡] Documentação de privacidade (`docs/security/lgpd-data-map.md` criada, aguardando revisão jurídica antes do go-live).

### P. DOCUMENTAÇÃO E CONTINUIDADE (13 ✅ · 6 🟡 · 1 ❌ — 65,0%)

- [🟡] README atualizado (atualizado na seção de VPS/CI, mas linha 16 ainda cita texto antigo de "quatro migrations").
- [✅] AGENTS.md atualizado (regras consolidadas de `main`, Project 3 e VPS Hostinger).
- [✅] Roadmap atualizado (`docs/roadmap.md` com histórico e commits até `ca88aaf`).
- [✅] Checklist oficial atualizado (este documento consolidado em `.MD/CHECKLIST.md`).
- [✅] Documentação da arquitetura (descrita em `README.md` e `docs/memory-ai.md`).
- [✅] Documentação da infraestrutura (`ops/hostinger/README.md`).
- [✅] Documentação do banco (`prisma/schema.prisma`, migrations e registros em `roadmap.md`).
- [🟡] Documentação da API (documentação dispersa em código e memória; sem referência OpenAPI/Swagger publicada).
- [❌] Documentação do Admin (manual prático de uso e cadastro para a equipe do cliente ainda não criado).
- [🟡] Documentação de segurança (`docs/security/threat-model.md` precisa incorporar as correções de 14/12 sobre CRM, DOMPurify, DTOs e headers).
- [🟡] Documentação de SEO (`docs/seo-architecture.md` completa, mas existente apenas na branch SEO).
- [🟡] Documentação de performance (números registrados em `docs/seo-architecture.md` na branch SEO e em `roadmap.md`).
- [✅] Documentação de testes (suites, scripts e CI documentados no workflow e roadmap).
- [✅] Documentação de CI/CD (`ops/hostinger/README.md` + `.github/workflows/*.yml`).
- [✅] Documentação de backup (`ops/hostinger/README.md` + `backup.sh`).
- [✅] Documentação de rollback (`ops/hostinger/README.md` + `deploy-release.sh` + `reconcile-release.sh`).
- [🟡] Manual de manutenção (infraestrutura documentada; falta rotina operacional para equipe editorial/comercial).
- [✅] Procedimentos para novos agentes (`AGENTS.md`, `docs/memory-ai.md` e regra de atualização contínua deste checklist).
- [✅] Registro das decisões técnicas (`docs/memory-ai.md`).
- [✅] Registro das pendências (consolidado abaixo e no `docs/roadmap.md`).

---

## Separação oficial do escopo comercial (Fase 1 vs Evoluções)

- **Requisitos obrigatórios da entrega atual (Fase 1):** catálogo ativo com busca, filtros, marcas, categorias, segmentos, blog, eventos, chat Nort integrado ao CRM, carrinho e envio de cotação, painel administrativo funcional, segurança dos formulários e sessões, SEO técnico básico e publicação estável no domínio oficial com dados reais aprovados e textos legais mínimos (LGPD).
- **Melhorias técnicas necessárias (antes do encerramento definitivo):** integração da branch SEO/Performance, validação do LCP mobile em produção, correção do link do Editor Visual no Admin (`VITE_STOREFRONT_URL`), exposição da rota/botão de anonimização LGPD, remoção de N+1/índices no CRM, correção de `updateProfile` e decisão sobre fluxos simulados (`Esqueci minha senha`, CAPTCHA, Atendimento e Trocas) e responsividade mobile do Admin/chat.
- **Evoluções futuras (P0 / Pós-go-live):** monitoramento avançado (CPU/RAM/Sentry/alertas), backup externo R2/S3, painel de usuários/segmentos no Admin, documentação OpenAPI e evolução orgânica contínua.
- **Formalmente fora do escopo da Fase 1 (`[➖]` / Fase Futura):** integração com ERP, checkout/pagamento online (Mercado Pago/Pix/cartão), cálculo comercial de frete, histórico de compras financeiro completo e Google Merchant Center para catálogo com preço fixo.

---

## Matriz de pendências priorizadas (P3 -> P0)

> Critério: **P3 — Pra ontem** (crítico de segurança, queda ou integridade); **P2 — Pra hoje** (impacto operacional ou comercial relevante); **P1 — Normal** (qualidade, manutenção e maturidade); **P0 — Pra depois** (evolução opcional sem bloquear entrega).

### P3 — Pra ontem
*(Nenhuma pendência crítica de segurança, indisponibilidade ou integridade aberta no ar em `https://comercialdonorte.com.br/` em 14/12/2026.)*

### P2 — Pra hoje

| Pendência | O que falta | Por que falta | Agente responsável | Em andamento? | Dependência | Critério de conclusão | Depende de Will ou cliente? |
|---|---|---|---|---|---|---|---|
| 1. Integração e deploy do pacote SEO + Performance | Integrar `feat/seo-performance-comercial-do-norte` (`f471e4a`) na `main`, aplicar `ops/hostinger/Caddyfile.integrated` na VPS e validar LCP mobile | Trabalho concluído em worktree isolado sob ordem de não commitar nem publicar | Orquestrador + SEO Specialist | Não | Autorização expressa para merge, push e atualização do Caddyfile | CI/deploy verdes, `sitemap.xml` limpo, tags OG/JSON-LD/canonical no ar e LCP mobile validado | Sim (Will autorizar merge/push/Caddy) |
| 2. Dados comerciais e catálogo definitivo | Revisar 32 produtos `DRAFT/RED`, remover rótulos "(demonstração)" em banners/configurações e confirmar 6 lojas, telefones, WhatsApp, horários, blog e eventos | Dados definitivos aguardam conferência com o cliente | Conteúdo / Will | Não | Confirmação oficial dos dados pela Comercial do Norte | Zero textos "(demonstração)" em produção, 32 produtos tratados e lojas/contatos validados | Sim (Cliente + Will) |
| 3. Páginas LGPD, consentimento e exclusão de conta | Criar `/privacidade`, `/termos`, aviso de cookies, corrigir link do rodapé (hoje vai para `/loja`) e ligar `PrivacyService.anonymizeCustomer` a endpoint e botão em `/conta` | Faltam dados jurídicos da empresa (CNPJ, razão social, DPO, texto) para as páginas e ligação da rota técnica | Dev Back + Dev Front | Não | Dados jurídicos e aprovação de texto pelo cliente | `/privacidade` e `/termos` publicados, rodapé corrigido, exclusão de conta funcional e testada | Sim (Cliente fornece dados; Will aprova) |
| 4. Correção de fluxos simulados ou incompletos na Conta/Login | Resolver `updateProfile` (checar `response.ok` e alinhar campos com API), definir e implementar ou ocultar "Esqueci minha senha", CAPTCHA real (ex: Turnstile) e Atendimento/Trocas (`/conta/atendimento`, `/conta/trocas`) | Identificados na auditoria de front-end sem contrato de API ou validação servidor | Dev Front + Dev Back | Não | Definição se entra SMTP real e atendimento na Fase 1 ou se ficam ocultos | Sem falsos positivos de sucesso nem simulações por `setTimeout` visíveis ao cliente | Sim (Will decidir escopo / SMTP) |
| 5. Redirect 308 do domínio antigo e erro do link "Abrir Editor Visual" | Redirecionar `lojacomercialdonorte.suporteide.digital` com HTTP 308 no Caddy e configurar `VITE_STOREFRONT_URL=https://comercialdonorte.com.br` no build Docker do Admin | Subdomínio legado ainda responde HTTP 200 e `apps/admin/Dockerfile` não recebe a URL do storefront em produção | DevOps / Dev Front | Não | Autorização para ajustar Caddyfile e Dockerfile | Subdomínio antigo redirecionando 308 e botão do Editor Visual abrindo `https://comercialdonorte.com.br/?editor=1` | Sim (Will autorizar deploy/Caddy) |
| 6. Homologação comercial e validação ponta a ponta | Testar em produção envio real de cotação ao comercial, Chat Nort -> WhatsApp/CRM, edição via Admin e fluxo mobile real com equipe comercial e cliente | Etapa 5.1 nunca foi executada formalmente após publicação | QA + Orquestrador | Não | Itens 1, 2 e 3 publicados | Ata/aceite da homologação registrado com fluxos comerciais aprovados | Sim (Will + Cliente) |

### P1 — Normal

| Pendência | O que falta | Por que falta | Agente responsável | Em andamento? | Dependência | Critério de conclusão | Depende de Will ou cliente? |
|---|---|---|---|---|---|---|---|
| 7. Token dedicado para `GET /api/v1/quotes/:publicId` | Avaliar e implementar token assinado dedicado na consulta pública de cotação ou registrar aceite formal do risco residual | Mapeado na auditoria de segurança; hoje depende do `publicId` e telefone mascarado | Dev Back + Segurança | Não | Decisão de UX sobre links de protocolo no WhatsApp | Consulta autenticada por token ou aceite formal registrado | Sim (decisão de Will) |
| 8. Responsividade mobile no Admin e Chat Nort | Adicionar rolagem horizontal nas 7 tabelas do Admin + modal de cotações, ajustar grid de dimensões e modal do chat em 360px | Mapeado na auditoria de UI; ainda não priorizado | Dev Front + QA | Não | Nenhuma técnica | Sem quebra ou corte horizontal em 360px validado por QA | Não |
| 9. Correção de N+1 no CRM, índices compostos e erros 400/404 | Remover loop N+1 de `syncOrphanQuotesToLeads`, aplicar 6 índices compostos aditivos no Prisma e converter `throw new Error` internos em exceções HTTP adequadas | Mapeado na auditoria de banco e backend | Banco de Dados + Dev Back | Não | Janela segura de migration | Queries CRM otimizadas, índices aplicados sem erro e status HTTP sem 500 falso | Não |
| 10. Endurecimento de headers CSP, limites no Admin e limpeza de constantes DEV | Adicionar `script-src` na CSP de Admin/Storefront, pôr `maxLength` nos inputs de posts/eventos/CRM/estoque, validar CPF/CNPJ no front, remover constantes de exemplo DEV e auditar proteção SSRF | Mapeado na auditoria de segurança/front | Segurança + Dev Front | Não | Testar compatibilidade de `script-src` com Next/Vite | CSP sem quebrar hidratação e formulários Admin alinhados aos limites dos DTOs | Não |
| 11. Limites de recursos nos containers e backup de configurações + retenção | Adicionar `cpus`/`mem_limit` nos `compose.*.yaml`, incluir Caddyfile/secrets criptografados e retenção automática no `backup.sh`, definir RPO/RTO | Operação VPS subiu com foco em estabilidade inicial antes de sintonia fina | DevOps / Orquestrador | Não | Acesso SSH autorizado na VPS ou via Git | Compose com limites, rotina de expurgo validada e RPO/RTO documentados | Sim (Will autorizar ajuste VPS) |
| 12. Cobertura QA complementar | Criar matriz automatizada de RBAC, remover mocks de guards/CRM em `forms-security.spec.ts`, testar preflight CORS, acessibilidade automatizada, carga e ensaio de rollback automático | Reportado explicitamente pelo QA como limites da revisão atual | QA | Não | PostgreSQL local ou execução dedicada no CI | Suítes executadas sem mocks enganosos e relatório aprovado | Não |
| 13. Gestão de Usuários e Segmentos no Admin + Dashboard Fase 1 | Criar telas administrativas para contas/permissões e segmentos; ajustar KPIs da Visão Geral para foco em cotações | Funcionalidades existem só no banco/API ou ainda exibem métricas de pedidos | Dev Front + Dev Back | Não | Priorização de entrega | Telas publicadas e testadas no Admin | Não |
| 14. Search Console, Business Profile e verificação Google | Verificar propriedade no Google Search Console, enviar `sitemap.xml`, configurar Google Business Profile com NAP oficial e avaliar `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Depende de contas Google externas e publicação da branch SEO | SEO Specialist + Will | Não | Pacote SEO publicado + acessos do cliente | Propriedade verificada e sitemap processado sem erros | Sim (Will + Cliente) |
| 15. Documentação complementar e treinamento do cliente | Atualizar `README.md` e `threat-model.md`, criar manual simples do Admin e realizar treinamento com a equipe do cliente | Priorizado após estabilização da produção | Orquestrador | Não | Fluxos finais publicados | Manual entregue e equipe do cliente treinada | Sim (Cliente) |

### P0 — Pra depois

| Pendência | O que falta | Por que falta | Agente responsável | Em andamento? | Dependência | Critério de conclusão | Depende de Will ou cliente? |
|---|---|---|---|---|---|---|---|
| 16. Backup externo off-site (Cloudflare R2 / S3) | Configurar envio criptografado diário dos backups para armazenamento fora da VPS | Depende de conta/bucket externo escolhido pelo responsável | DevOps + Will | Não | Conta R2/S3 autorizada | Cópia externa automática testada com restore | Sim (Will aprovar conta/custo) |
| 17. Monitoramento contínuo e alertas (CPU, RAM, disco, erros, uptime) | Implantar coleta de métricas, agregação de erros (ex: Sentry), envio de Web Vitals e alertas em canal do time | Infraestrutura básica usa apenas `check-infra.sh` local a cada 5 min | DevOps / Orquestrador | Não | Definição de ferramenta e canal de alerta | Alertas disparando em teste simulado de queda/disco | Sim (Will escolher ferramenta) |
| 18. NetBird (VPN privada) para SSH/Portainer | Enrolar VPS no workspace NetBird autorizado e fechar porta 22 pública | Adiado da Etapa 2 por não ser bloqueante para funcionamento | DevOps + Will | Não | Workspace NetBird e decisão do responsável | Acesso via VPN validado sem perder recuperação | Sim (Will) |
| 19. Autoridade temática, análise de concorrentes, backlinks e Google Analytics | Estudo orgânico de concorrentes, calendário editorial, backlinks e GA4 (se autorizado após LGPD) | Trabalho contínuo pós-lançamento | SEO Specialist | Não | Site lançado + aprovação LGPD/GA4 | Plano editorial contínuo em operação | Sim (Will + Cliente) |

---

## Histórico detalhado IDE Digital (Etapas 01 a 05 — preservado e reconciliado)

> Mantido integralmente abaixo para preservar a rastreabilidade histórica com o padrão IDE Digital, conciliado com as evidências de 14/12/2026.

### ETAPA 01 — PRÉ-PROJETO E PLANEJAMENTO

#### 1.1 — Pesquisa e levantamento
- [✅] Levantamento das necessidades da Comercial do Norte
- [✅] Definição dos objetivos do novo site
- [✅] Pesquisa de referências e concorrentes
- [✅] Definição das funcionalidades e entregáveis
- [✅] Confirmação final do escopo e das informações com o cliente

#### 1.2 — UX/UI e arquitetura
- [✅] Definição das páginas e seções principais
- [✅] Organização da navegação e dos fluxos do usuário
- [✅] Criação dos wireframes e referências de layout
- [✅] Definição da identidade visual — azul e vermelho
- [✅] Criação e aplicação do padrão visual do site
- [✅] Aprovação final dos layouts pelo cliente

#### 1.3 — Preparação técnica
- [✅] Definição das tecnologias do projeto
- [✅] Criação e configuração do repositório GitHub
- [✅] Preparação do ambiente de desenvolvimento
- [✅] Configuração inicial do banco de dados
- [✅] Preparação da estrutura técnica do site e do painel

### ETAPA 02 — DESENVOLVIMENTO CORE

#### 2.1 — Páginas públicas (PG 01 — Home / Página Inicial)
- [✅] S1 — Header / Logo, menu principal e busca (atualizado em `0188a32`)
- [✅] S2 — Localização / Campo de CEP e identificação de região
- [✅] S3 — Banner principal / Carrossel de campanhas
- [✅] S4 — Categorias em destaque
- [✅] S5 — Vitrines de ofertas e produtos promocionais
- [✅] S6 — Compre por Marca / Carrossel de marcas parceiras
- [✅] S7 — Mais Vendidos / Produtos em destaque
- [✅] S8 — Segmentos / Cards para os diferentes tipos de negócio
- [✅] S9 — Refinamento da seção de Segmentos conforme layout aprovado
- [✅] S10 — Banners e faixas promocionais
- [✅] S11 — Para Você / Recomendações de produtos
- [✅] S12 — Workshops e Aulas de Confeitaria / Estrutura inicial
- [✅] S13 — Finalização da seção de Confeitaria conforme novo layout
- [✅] S14 — Eventos / Carrossel de eventos
- [✅] S15 — Explica Aí Nort / Conteúdos e dicas
- [➖] S16 — Instagram / Seção de conteúdo da rede social *(removida do escopo a pedido do cliente em 10/11/2026)*
- [✅] S17 — Avaliações e depoimentos reais dos clientes *(5 avaliações reais Google Maps nota 4.3 integradas em 10/11/2026; validar manutenção final com cliente)*
- [✅] S18 — Localização / Mapa e apresentação das unidades
- [✅] S19 — Footer / Contatos, links e redes sociais *(pendente ajuste do link "Termos & Privacidade")*
- [✅] S20 — Nort / Chat flutuante de atendimento *(endurecido com token HMAC em `2f58653`)*

#### 2.2 — Página de Login
- [✅] Layout e navegação principal do site
- [✅] Página de login
- [✅] Estrutura de autenticação e permissões
- [✅] Integração inicial entre o acesso da vitrine e do painel
- [✅] Validação final dos acessos e permissões (`idedigitalbr@gmail.com` validada em produção com `ADMIN`)

#### 2.3 — Painel administrativo
**PG 01 — Dashboard Principal**
- [✅] S1 — Estrutura visual do painel
- [✅] S2 — Sidebar / Menu administrativo
- [✅] S3 — Navegação entre os módulos
- [🟡] S4 — Indicadores e resumos iniciais *(funcional, mas exibe rótulos herdados de pedidos/pagamento)*
- [✅] S5 — Acesso rápido às ferramentas de gerenciamento

**PG 02 — Configurações Administrativas**
- [✅] S1 — Estrutura das configurações
- [✅] S2 — Gerenciamento de dados e conteúdos
- [🟡] S3 — Editor visual da vitrine *(funcional, mas botão no Admin publicado aponta para fallback localhost sem `VITE_STOREFRONT_URL`)*
- [❌] S4 — Validação, ajustes e testes finais

#### 2.4 — Funcionalidades principais
- [✅] Estrutura de cadastro de produtos e categorias
- [✅] Integração inicial do catálogo com o banco de dados
- [✅] Comunicação entre site e painel administrativo
- [✅] Estrutura do carrinho de cotação
- [✅] Recebimento de cotações no painel comercial

### ETAPA 03 — DESENVOLVIMENTO COMPLEMENTAR

#### 3.1 — Demais páginas públicas
- **PG 03 — Catálogo de Produtos:** S1–S4 `[✅]`, Validação final `[🟡]`
- **PG 04 — Página do Produto:** S1–S4 `[✅]`, Validação final `[🟡]`
- **PG 05 — Carrinho de Cotação:** S1–S5 `[✅]`, Validação final `[🟡]`
- **PG 06 — Marcas:** S1–S4 `[✅]`, S5 Substituição catálogo definitivo `[🟡]` *(697 ativos importados + 32 `DRAFT/RED` para revisão)*, Validação final `[🟡]`
- **PG 07 — Segmentos / Para o Seu Negócio:** S1–S3 `[✅]`, S4 Validação final `[🟡]`
- **PG 08 — Blog / Explica Aí Nort:** S1–S5 `[✅]`, S6 Validação final `[🟡]`
- **PG 09 — Eventos e Workshops:** S1–S4 `[✅]`, S5 Validação final `[🟡]`
- **PG 10 — Outras Páginas do Catálogo:** Ofertas, Mais Vendidos e Favoritos `[✅]`

#### 3.2 — Demais módulos administrativos
- **PG 03 — Gestão do Catálogo:** Listagem, categorias, marcas e preços `[✅]`, Validação dos dados reais `[❌]`
- **PG 04 — Gestão de Cotações:** Listagem, visualização e status `[✅]`, Validação com equipe comercial `[❌]`
- **PG 05 — Gestão de Conteúdo:** Posts, eventos e editor visual `[✅]`, Validação edição/prévia/publicação `[🟡]`
- **PG 06 — Atendimento e Clientes:** Estrutura inicial e registros do Nort `[✅]`, Validação da integração comercial `[❌]`

#### 3.3 — Funcionalidades complementares
- [✅] Busca e filtros avançados do catálogo
- [✅] Carrosséis e banners promocionais
- [✅] Chat flutuante com o mascote Nort
- [✅] Inclusão do Podcast Universo Business no menu
- [✅] Inclusão do YouTube e símbolo Universo Business no rodapé
- [✅] Identificação da unidade de atendimento pelo CEP/localização
- [❌] Validação, ajustes e testes finais

### ETAPA 04 — REFINAMENTO, INTEGRAÇÕES E QA

#### 4.1 — Refinamento UI/UX
- [✅] Padronização inicial das cores e fontes
- [✅] Padronização dos títulos e componentes visuais
- [✅] Ajustes iniciais nos cards e imagens dos segmentos
- [✅] Atualização da interação do Nort no cabeçalho
- [❌] Refinamento final das páginas e seções conforme os layouts aprovados
- [❌] Revisão dos tamanhos, espaçamentos e alinhamentos
- [❌] Revisão de botões, menus e animações
- [❌] Ajustes finais para computador, tablet e celular (inclui tabelas Admin + modal chat 360px)
- [❌] Revisão de acessibilidade e facilidade de navegação

#### 4.2 — Conteúdo e informações oficiais
- [🟡] Confirmar a relação definitiva de produtos e preços *(729 importados em modo sob cotação; falta revisão dos 32 `DRAFT/RED`)*
- [🟡] Substituir os produtos demonstrativos pelos dados reais *(catálogo base real importado, mas textos "(demonstração)" permanecem em banners/site config)*
- [🔒] Confirmar marcas, submarcas e materiais de divulgação
- [🔒] Revisar fotos, descrições e categorias
- [🔒] Validar os dados das seis unidades cadastradas
- [🔒] Confirmar telefones, WhatsApp e horários de atendimento
- [✅] Substituir depoimentos ilustrativos por avaliações reais ou retirar o bloco *(5 avaliações reais do Google Maps integradas; confirmar aprovação final na homologação)*
- [🔒] Revisar os links das redes sociais, Podcast e YouTube
- [🔒] Confirmar conteúdos e vídeos do Explica Aí Nort
- [🔒] Validar as informações e condições dos treinamentos de Confeitaria
- [🔒] Revisar informações sobre cotação, retirada e entrega
- [🔒] Validar textos de privacidade e tratamento dos dados dos clientes

#### 4.3 — Integrações e testes
- [✅] Desenvolvimento inicial das integrações do catálogo e cotações
- [✅] Preparação de testes automatizados
- [🟡] Configurações iniciais de SEO e otimização do site *(pronto na branch SEO `f471e4a`; aguardando integração e publicação)*
- [❌] Testar o envio de cotações até o atendimento comercial
- [❌] Testar o chat Nort e o encaminhamento pelo WhatsApp/CRM
- [❌] Testar a edição e publicação pelo painel administrativo
- [❌] Testar menus, links, filtros, formulários e botões
- [❌] Revisar a navegação no celular e em diferentes navegadores
- [❌] Executar os testes completos na versão final do projeto
- [❌] Corrigir os erros encontrados
- [✅] Revisão geral de segurança e estabilidade *(auditoria de formulários, CRM HMAC, headers e sanitização publicados até `ca88aaf`; restam pontos P1/P2 listados na Área H)*
- [❌] QA final / Aprovação interna da equipe

### ETAPA 05 — GO-LIVE, ENTREGA E LANÇAMENTO

#### 5.1 — Homologação
- [❌] Apresentação da versão final ao cliente
- [❌] Validação de páginas, conteúdos e funcionalidades
- [❌] Registro e aplicação dos ajustes solicitados
- [❌] Aprovação final do projeto

#### 5.2 — Deploy / Publicação
- [✅] Preparação inicial dos ambientes online
- [✅] Configuração inicial de acesso seguro por HTTPS
- [✅] Confirmação do domínio oficial (`https://comercialdonorte.com.br/` e `www` com 308 validados ao vivo)
- [✅] Configurações técnicas da Hostinger — hospedagem, banco, armazenamento, backups e monitoramento
- [✅] Esteira CI/CD automática (GitHub Actions `CI` -> `Deploy VPS Hostinger` operacional)
- [🟡] Publicação da versão definitiva do site *(versão atual estável no ar, ainda faltando branch SEO, LGPD e dados finais)*
- [🟡] Testes e conferências após a publicação *(smoke pós-deploy OK; reteste final necessário após SEO e conteúdo)*

#### 5.3 — Entrega e lançamento
- [🔒] Organização dos acessos da equipe
- [❌] Treinamento sobre cadastro e edição de produtos
- [❌] Orientação sobre gerenciamento de conteúdo e cotações
- [❌] Documentação básica de utilização
- [❌] Lançamento oficial do site
- [❌] Acompanhamento inicial após o lançamento
- [❌] Correção de eventuais problemas encontrados
- [❌] Entrega formal ao cliente
- [❌] Encerramento do projeto

### FASE FUTURA — E-COMMERCE COMPLETO (Fora do escopo da Fase 1)
- [➖] Integração automática com o sistema ERP
- [➖] Compra e pagamento diretamente pelo site
- [➖] Cálculo automático de frete
- [➖] Ampliação da conta do cliente e do histórico de compras

---

## Regras de acompanhamento — IDE Digital
- **Etapas:** cinco fases padronizadas de desenvolvimento.
- **PG / S:** identificação das páginas públicas ou administrativas e suas seções.
- **Indicador único:** apenas itens `[✅]` contam como concluídos na produção/escopo.
- **Aceite final:** uma página somente é considerada entregue quando estiver funcional, publicada e aprovada na homologação.
- **Controle único:** atualizações de progresso de qualquer agente devem convergir obrigatoriamente neste `.MD/CHECKLIST.md`.
