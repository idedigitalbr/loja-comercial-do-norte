# CHECKLIST MASTER OFICIAL — COMERCIAL DO NORTE

**Projeto:** Novo Site / Loja Virtual — Comercial do Norte
**Cliente:** Comercial do Norte (distribuidora de plásticos, descartáveis, embalagens e mercearia)
**Repositório:** [loja-comercial-do-norte](https://github.com/idedigitalbr/loja-comercial-do-norte)
**Escopo vigente (Fase 1):** Catálogo digital + solicitação de cotações online (sem cobrança ou cálculo comercial de frete)
**Estado da `main` / Produção:** `248adeb` está na `main` e em produção; CI (run `49603005216`) e deploy (run `49604389457`) passaram.
**Pacotes integrados localmente:** SEO/performance, banco/CRM, backend/LGPD, segurança/cotações, Storefront/Admin e QA. Os commits originais estão registrados no histórico abaixo e os worktrees de origem foram preservados.
**Última atualização:** 15/12/2026, pós-deploy `248adeb`, validação Lighthouse repetida e smoke em produção.

> **Regra Permanente de Manutenção:** Este arquivo (`.MD/CHECKLIST.md`) é o **único checklist oficial e permanente do projeto**. Nenhuma frente deve criar checklists concorrentes. Sempre que um agente concluir uma tarefa ou ocorrer publicação relevante, o Orquestrador deve atualizar ou coordenar a atualização deste documento junto com `docs/memory-ai.md` e `docs/roadmap.md`.

**Documentos técnicos de referência (sem duplicação):**
- Contexto e decisões: [`docs/memory-ai.md`](../docs/memory-ai.md)
- Auditoria e evidências cronológicas: [`docs/roadmap.md`](../docs/roadmap.md)
- Operação VPS, CI/CD e rollback: [`ops/hostinger/README.md`](../ops/hostinger/README.md)
- Segurança e LGPD: [`docs/security/threat-model.md`](../docs/security/threat-model.md) e [`docs/security/lgpd-data-map.md`](../docs/security/lgpd-data-map.md)
- Arquitetura SEO integrada à `main`: [`docs/seo-architecture.md`](../docs/seo-architecture.md)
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

### Atualização de execução — 14/12/2026 (histórico)

- Integrados na `main` local, sem conflitos, os seis pacotes entregues: `86b6884` (DB/CRM), `bcf68d9` (API/LGPD), `0ae11ab` (segurança), `cbce3f8` (Storefront/Admin), `7c70b0f` (SEO/performance) e `eb66d9d` (QA). A base `627bc5a` já continha a primeira tranche SEO/Caddy; o trabalho original `f471e4a` já era ancestral dessa base.
- Validação da integração: `pnpm typecheck`, `pnpm lint` e CI completos passaram; Admin **19 arquivos / 60 testes**, Storefront **71 arquivos / 351 testes**. A execução local de `pnpm test` foi bloqueada pelo PostgreSQL local ausente, mas o CI passou com PostgreSQL efêmero, migration, testes, backup/restore, E2E e build. Um primeiro deploy falhou antes de conectar por timeout SSH; a tentativa oficial seguinte concluiu com sucesso (runs `49371373331` e `49371663273`).
- Pós-deploy de `1811fef`: Home, `/loja`, `/privacidade`, `/termos`, `/admin/` e `/api/v1/health` retornaram HTTP 200; API informou `status=ok`, `database=up`; cotações sem token retornaram 401; Admin/API mantêm `X-Robots-Tag: noindex, nofollow`; domínio antigo redireciona 308 preservando caminho/query. Teste de layout em browser em 360 e 1440 px: Home/Admin sem overflow horizontal.
- Lighthouse 13.8.0, produção, modo mobile e preset comparável: cache frio Performance **80**, SEO **100**, LCP **3,4 s**, FCP **2,0 s**, TBT **390 ms**, CLS **0,003**; cache aquecido Performance **90**, SEO **100**, LCP **2,1 s**, FCP **2,1 s**, TBT **300 ms**, CLS **0,003**. PSI retornou HTTP 429 por quota zero, então CrUX/dados de campo não foram obtidos; INP não foi medido. A baseline anterior de **217/381 = 57,0%** é histórica. A medição aquecida atingiu a meta laboratorial, mas a meta de LCP ainda não é estável em cache frio.
- Code-splitting SSR dos 11 widgets abaixo da dobra e correção do skeleton foram integrados/publicados. Tabelas do Admin a 360 px foram corrigidas; nesta revisão Playwright isolado executou a11y/mobile e fluxos principais, 16/16 aprovados. Lighthouse e produção registrados abaixo.
- Bloqueios de cliente mantidos: aprovação de dados comerciais e jurídicos, homologação comercial, acesso Google/Search Console/Business Profile e escolha/autorização de serviços externos. NetBird permanece adiado. SMTP de produção segue desligado; os fluxos de recuperação ficam indisponíveis até a configuração real.
- Follow-up de LCP publicado em `d150a50`: Lighthouse mobile em produção (14/12/2026 19:44 UTC) registrou Performance **91**, SEO **100**, LCP **2,0 s**, FCP **2,0 s**, TBT **300 ms** e CLS **0,003**. Uma medição de laboratório atingiu as metas de Performance ≥90 e LCP ≤2,5 s; PSI/CrUX segue sem dado de campo (HTTP 429, quota zero), então isso não é garantia de desempenho real para todos os usuários.
- Responsividade do Admin corrigida no commit `d53b93d`: em 360 px a tela de produtos mantém o documento em 345 px e a tabela grande rola dentro da área própria (908 px), sem alargar a página.
- Correção final `fa75af2`: lista de posts passou a respeitar o limite de 50 itens aceito pela API; CI e deploy passaram e a página autenticada de posts carregou os quatro registros em produção, sem erro de rede observado.
- Recontagem inicial desta atualização: 294 concluídos e 60 parciais. Auditoria posterior das linhas A–P encontrou 4 estados desatualizados no resumo; a contagem atual corrigida está na seção “Contagem consolidada”.
- Inventário comercial e pendências do cliente listados abaixo. Não publicar produtos nem alterar textos/dados legais, comerciais, lojas ou campanhas sem confirmação do responsável. Nenhum contato externo foi enviado.
- Logo administrativo corrigido pela tela de Configurações com o arquivo oficial `apps/storefront/public/logo-comercial-do-norte.png`: a nova mídia `/storage/uploads/cd9447bc-30ae-4248-92f1-e037d45fe9b0/960.webp` retorna HTTP 200 (`image/webp`). Os arquivos estáticos `/favicon.ico` e `/favicon.png` também retornam 200; `faviconPath` administrativo continua nulo e não controla esses favicons estáticos.
- Lighthouse 13.8.0 pós-deploy `11c70cf`, mobile e mesmo preset (15/12): 1ª execução 12:09:37 -03, Performance 75, LCP 2,0 s, TBT 980 ms; 2ª execução 12:10:13 -03, Performance 74, LCP 3,3 s, TBT 650 ms. SEO 100, acessibilidade 94 e CLS 0,003 em ambas. A11y não melhorou no score; rótulo da campanha e alvos do Hero foram ajustados, mas permanecem falhas de contraste em outros textos e alvos pequenos em outros carrosséis. Performance ≥90 e LCP estável ≤2,5 s não foram atingidos. PSI/CrUX retornou 429; INP de campo não medido.

### Atualização de execução — 15/12/2026

- Produção recebeu `11c70cf` (CI `49570308835` e deploy `49571492801`, ambos verdes). Smoke somente leitura: Home, loja, categoria, produto, marca, cotação, Admin, health, sitemap e robots `200`; API confirmou banco `up`.
- OpenAPI 3.0 publicada no Admin, com 131 paths e 74 schemas; sessão e `settings.manage` exigidos. Geração do JSON, 9 testes focados, typecheck, lint e build passaram; CI completou testes, backup/restore descartáveis, E2E da API, browser isolado e build.
- Auditoria de segurança: `pnpm audit --prod` passou sem vulnerabilidades conhecidas e agora faz parte do CI. Playwright isolado inclui SEO/performance e acessibilidade/mobile; 21/21 testes isolados passaram localmente. `AdminUsersPage` usa papéis retornados pela API e envia o DTO `roles`; teste de regressão passou. `QuoteStatusDto.reason` recebeu sanitização e teste.
- A contagem atual das 381 linhas A–P é 300 concluídos, 54 parciais, 13 pendentes e 14 bloqueados: 78,7% rigoroso e 85,8% ponderado. “Validado” corresponde a 300 itens concluídos; o checklist não registra publicação por linha, então não fornece subtotal publicado independente confiável. Não há homologação comercial formal.
- Nome acessível do seletor, área de clique dos dots do Hero e adiamento dos widgets globais (fallback 4 s) foram publicados em `11c70cf`; typecheck, lint, 6 testes, build, CI, deploy e smoke passaram. A11y permaneceu em 94 e Performance ficou em 75/74; esses objetivos seguem parciais. A segunda execução teve LCP 3,3 s, então o limite de 2,5 s não está estável.
- Pendências que seguem dependentes de validação/aprovação/acesso ou contratação: auditoria formal WCAG/leitor de tela, aceite comercial, conteúdo/dados de catálogo/unidades, jurídico/LGPD, SMTP e contas Google; PSI/CrUX (429), métricas internas da VPS, sincronização inicial dos scripts de operação e serviços externos de alerta/backup e acesso/quota correspondentes.
- Em `248adeb`, carrosséis e paginação receberam áreas de toque ampliadas; o favorito do produto foi separado do link que abre a imagem/produto. Typecheck, lint, build e 31 testes focados passaram. CI 49603005216 e deploy 49604389457 passaram. Lighthouse mobile pós-publicação em produção: 17:37:41 UTC (cache limpo) Performance 81, A11y 100, SEO 100, LCP 1,989 s, TBT 647 ms, CLS 0,003; 17:38:19 UTC (cache retido) Performance 83, A11y 100, SEO 100, LCP 1,676 s, TBT 635 ms, CLS 0,003. Auditorias Lighthouse de contraste e tamanho de alvos não reportaram falhas nessas execuções. A meta de Performance ≥90 segue pendente; duas amostras não constituem dados de campo nem garantia de estabilidade.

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

Foram auditados **385 itens** em 16 áreas. Excluindo 1 requisito fora da Fase 1 e 3 adiados, o denominador permanece **381 requisitos do escopo vigente**. Após publicar OpenAPI e corrigir a interface de permissões, a contagem das linhas A–P é: **300 concluídos**, **54 parciais**, **13 pendentes** e **14 bloqueados**; nenhuma categoria está em andamento. A diferença de quatro itens em relação ao resumo anterior vinha de subtotais desatualizados nas áreas F e H. A baseline anterior de `217/381 = 57,0%` é histórica.

`Publicado` e `validado` são atributos transversais, não estados adicionais. Os **300 requisitos `[✅]`** têm evidência compatível com a natureza do item e estão publicados quando se aplica. A contagem de publicação não é um campo separado por requisito; por isso não há subtotal publicado confiável para somar ou comparar. Parte dos 54 parciais também está publicada, mas permanece parcial por depender de aprovação/dados, estabilidade em cache frio, cobertura mobile/a11y completa ou configuração operacional.

| Área | No escopo | Concluído (`✅`) | Em andamento (`▶️`) | Parcial / Aguardando (`🟡`) | Pendente (`❌`) | Bloqueado (`🔒`) | Percentual (`✅/escopo`) |
|---|---:|---:|---:|---:|---:|---:|---:|
| A. Infraestrutura e VPS | 21 | 18 | 0 | 2 | 1 | 0 | 85,7% |
| B. Domínio e Cloudflare | 13 | 12 | 0 | 1 | 0 | 0 | 92,3% |
| C. GitHub e CI/CD | 20 | 20 | 0 | 0 | 0 | 0 | 100,0% |
| D. Banco de Dados | 15 | 14 | 0 | 1 | 0 | 0 | 93,3% |
| E. Backend e API | 25 | 21 | 0 | 4 | 0 | 0 | 84,0% |
| F. Storefront — Loja Pública | 33 | 26 | 0 | 7 | 0 | 0 | 78,8% |
| G. Painel Administrativo | 26 | 23 | 0 | 3 | 0 | 0 | 88,5% |
| H. Segurança e Sanitização | 54 | 52 | 0 | 2 | 0 | 0 | 96,3% |
| I. SEO Técnico | 35 | 30 | 0 | 4 | 0 | 1 | 85,7% |
| J. Google Ranking e Presença Digital | 14 | 1 | 0 | 5 | 0 | 8 | 7,1% |
| K. Performance e Otimização de Imagens | 34 | 26 | 0 | 7 | 1 | 0 | 76,5% |
| L. Backups e Recuperação | 16 | 9 | 0 | 3 | 3 | 1 | 56,3% |
| M. Monitoramento e Observabilidade | 16 | 5 | 0 | 4 | 7 | 0 | 31,3% |
| N. QA e Homologação | 27 | 19 | 0 | 7 | 1 | 0 | 70,4% |
| O. LGPD e Privacidade | 12 | 4 | 0 | 4 | 0 | 4 | 33,3% |
| P. Documentação e Continuidade | 20 | 20 | 0 | 0 | 0 | 0 | 100,0% |
| **TOTAL ATUAL NO ESCOPO** | **381** | **300** | **0** | **54** | **13** | **14** | **78,7% rigoroso** |

### Os 4 percentuais globais e método de cálculo

1. **Percentual técnico ponderado:** **85,8%** (`(300 + 54 × 0,5) ÷ 381`). O peso parcial é indicador de progresso, não substitui critérios de aceite.
2. **Percentual geral rigoroso:** **78,7%** (`300 ÷ 381`, somente `[✅]`).
3. **Itens concluídos e validados:** **300**. Os itens publicáveis deste conjunto estão publicados; o checklist não registra um campo separado para contar somente os publicados. **Homologação comercial formal:** ainda não recebida.
4. **Percentual técnico excluindo bloqueios externos:** **81,7% rigoroso** (`300 ÷ (381 − 14)`) ou **89,1% ponderado** (`(300 + 27) ÷ 367`). O percentual geral continua usando os 381 itens, sem remover bloqueios humanos.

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

### B. DOMÍNIO E CLOUDFLARE (12 ✅ · 1 🟡 — 92,3%)

- [✅] Domínio oficial configurado (`https://comercialdonorte.com.br/` respondendo HTTP 200 ao vivo em 14/12/2026).
- [✅] DNS correto (resolvendo via Cloudflare para `189.12.124.12`, incluindo CNAME `www`).
- [✅] HTTPS válido (validado ao vivo em raiz, `/admin/`, `/api/v1/health` e `www`).
- [✅] Certificado SSL (Let's Encrypt via Caddy ACME HTTP-01 para raiz e `www`, válido até 14/03/2027).
- [✅] Renovação automática (gerenciada nativamente pelo Caddy).
- [✅] Domínio WWW funcionando (`https://www.comercialdonorte.com.br/` respondendo HTTP 308 para a raiz).
- [✅] Erro 525 resolvido (bloco `www` adicionado ao Caddyfile em 14/12/2026 e validado com proxy Cloudflare ativo).
- [✅] Redirecionamento WWW para domínio principal (`308` preservando caminho e query string `/compras?busca=copo`).
- [✅] Redirecionamento HTTP para HTTPS (`http://comercialdonorte.com.br/` responde HTTP 308 para `https://`).
- [✅] Domínio canônico correto (canonical absoluta validada nas páginas públicas).
- [✅] Endereço antigo tratado corretamente (redirect 308 preserva path e query; validado ao vivo).
- [🟡] Cloudflare configurada (DNS, proxy e regras automáticas de bot no `robots.txt` ativos; ajuste fino de cache/WAF depende de acesso do responsável).
- [✅] Ausência de loops de redirecionamento (testado ao vivo em HTTP/HTTPS/WWW).

### C. GITHUB E CI/CD (20 ✅ — 100,0%)

- [✅] Repositório organizado (`idedigitalbr/loja-comercial-do-norte`, política única na `main`).
- [✅] Código sincronizado entre `main` e `origin/main`; pacotes integrados e CI/deploy oficiais aprovados.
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

### D. BANCO DE DADOS (14 ✅ · 1 🟡 — 93,3%)

- [✅] PostgreSQL funcionando (`postgres:18` saudável na VPS; `/api/v1/health` retorna `database: up`).
- [✅] Prisma configurado (`prisma/schema.prisma` com 67 models).
- [✅] Banco local migrado (68 tabelas e 7.819 registros transferidos e verificados na VPS; nota: PostgreSQL local da máquina estava desligado nas últimas rodadas QA, com CI validando contra PostgreSQL 17 efêmero).
- [✅] Integridade das tabelas (contagens e schema conferidos na migração e CI).
- [✅] Integridade dos registros (729 produtos, 827 variantes, 65 marcas, 53 categorias, 11 segmentos, 7 tags).
- [✅] Relacionamentos consistentes (vínculo `Quote -> CrmLead`, categorias hierárquicas e variantes).
- [✅] Migrations organizadas (11 migrations versionadas em `prisma/migrations`).
- [✅] Índices adequados (6 índices compostos aditivos integrados; migration validada).
- [✅] Performance das consultas (N+1 em sincronização de cotações órfãs substituído por operações em lote e testes aprovados).
- [✅] Conexões protegidas (rede Docker `internal: true`, sem porta pública exposta, role de aplicação isolada).
- [✅] Persistência (volume Docker `postgres`).
- [✅] Backup automático (`comercial-norte-backup.timer` diário às 03:30 + backup pré-deploy).
- [✅] Restauração validada (validada localmente 67 tabelas, no CI `pnpm test:backup` e em banco QA descartável na VPS).
- [✅] Consistência entre banco e mídias (2.553 arquivos transferidos e conferidos na VPS).
- [🟡] Dados reais preservados (729 produtos reais sem preços inventados, porém 32 produtos continuam em `DRAFT/RED` e configurações/banners em produção ainda exibem textos "(demonstração)").

### E. BACKEND E API (21 ✅ · 4 🟡 — 84,0%)

- [✅] API NestJS online (`https://comercialdonorte.com.br/api/v1/health` retorna HTTP 200).
- [✅] Endpoints públicos funcionando (`/catalog/products`, `/categories`, `/brands`, `/segments`, `/tags`, `/posts`, `/events`, `/site/config`, `/quotes`, `/crm/leads`).
- [✅] Endpoints administrativos funcionando (protegidos por sessão e permissões; retorno `401` para anônimo validado ao vivo).
- [✅] Regras de negócio (Fase 1 catálogo + cotação sem cobrança, idempotência com lock transacional no PostgreSQL).
- [✅] DTOs configurados com `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`).
- [🟡] Validação de dados (perfil e consentimento usam contratos reais e CPF/CNPJ tem validação algorítmica; Atendimento/Trocas não têm endpoint de solicitação e mostram canais reais).
- [✅] Tratamento de erros (`Error` HTTP indevidos foram convertidos em exceções NestJS apropriadas nos fluxos revisados).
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
- [🟡] Performance (N+1 do CRM eliminado e índices aplicados; teste de carga com API/PostgreSQL completo ainda não foi executado).
- [✅] Integração com o banco (Prisma 6 + PostgreSQL 18 validado em produção).

### F. STOREFRONT — LOJA PÚBLICA (26 ✅ · 7 🟡 — 78,8%)

- [✅] Home renderizando com HTTP 200 e 16 seções canônicas (S16 Instagram removida do escopo e S17 com avaliações reais do Google Maps).
- [✅] Cabeçalho publicado e validado após ajuste recente `0188a32` (remoção do botão de orçamento no topo direito e centralização da barra vermelha).
- [✅] Rodapé (links apontam às rotas `/termos` e `/privacidade`; textos oficiais ainda dependem de aprovação jurídica).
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
- [🟡] Login real sem credenciais DEV/CAPTCHA simulado; recuperação informa indisponibilidade enquanto SMTP estiver desligado.
- [✅] Cadastro (integrado com `/api/v1/auth/register` e rate limit).
- [🟡] Área do cliente valida resposta e persiste campos suportados; Atendimento/Trocas exibem canais reais sem formulário de envio. Anonimização continua desligada.
- [✅] Chat (Nort flutuante integrado ao CRM com token Bearer HMAC-SHA256 e seleção de loja).
- [✅] WhatsApp (links pré-preenchidos por loja no chat e na confirmação de cotação).
- [🟡] Informações das lojas (6 unidades cadastradas em `stores-data.ts`, aguardando validação oficial dos dados com o cliente).
- [✅] Localização (CEP manual permanece disponível e prompt automático de GPS não é disparado no carregamento).
- [🟡] Responsividade mobile (E2E isolado em 360px aprovado; falta conferir dispositivos físicos, sem evidência de overflow no teste automatizado).
- [✅] Responsividade desktop (testada e publicada).
- [✅] Estados de carregamento (skeletons `loading.tsx` nas rotas públicas principais).
- [✅] Skeletons (implementados na Home e listagens com preservação de CLS).
- [✅] Estados vazios (tratados em busca, favoritos, cotação e listagens).
- [✅] Mensagens de erro (`error.tsx`, `not-found.tsx` e alertas de formulário).
- [✅] Links principais (termos/privacidade corrigidos e `/workshops` redireciona para a rota canônica).
- [🟡] Imagens (15 imagens reais de produtos respondem WebP 200; assets e lazy loading otimizados; alguns banners e LCP em cache frio ainda variam).
- [✅] Navegação (fluxos principais do usuário testados em E2E isolado).
- [🟡] Acessibilidade (landmarks, headings, alt, labels, foco e layout foram testados em Playwright 360px; auditoria formal WCAG/leitor de tela continua pendente).
- [🟡] Identidade visual (azul e vermelho aplicados; faltam remoção de textos "(demonstração)" em produção e refinamento final Etapa 4.1).

### G. PAINEL ADMINISTRATIVO (23 ✅ · 3 🟡 — 88,5%)

- [✅] Login administrativo (`/admin/` carregando HTTP 200, login com conta `idedigitalbr@gmail.com` validado ao vivo).
- [✅] Dashboard (KPIs focados em catálogo, cotações e CRM; conteúdo demonstrativo segue aguardando aprovação editorial).
- [✅] Gestão de produtos (`ProductListPage`, `ProductEditorPage`, `ProductForm` com DOMPurify e semáforo de auditoria).
- [✅] Gestão de categorias (`CategoriesPage` com árvore e edição).
- [✅] Gestão de marcas (`BrandsPage` e `BrandEditorPage` com submarcas).
- [✅] Gestão de tags (`TagsPage`).
- [✅] Gestão de segmentos (CRUD dedicado integrado à API e RBAC).
- [✅] Gestão de imagens (upload na ficha de produto e banners via `AdminMediaController`).
- [✅] Gestão de banners/Editor Visual (URL da vitrine usa `VITE_STOREFRONT_URL` com fallback seguro; conteúdo demonstrativo aguarda aprovação).
- [🟡] Configuração da Home (editor visual publicado e configurável; arte/texto definitivo dos banners aguarda aprovação).
- [✅] Gestão de posts (`PostListPage`, `PostEditorPage`, `PostCategoriesPage`).
- [✅] Gestão de eventos (`EventListPage`, `EventEditorPage`).
- [✅] CRM (`CRMPage` unificada com Kanban, Lista, filtros, drag-and-drop, chat e cotações).
- [✅] Gestão de cotações (integrada ao CRM com rotas `/admin/cotacoes` redirecionadas).
- [✅] Gestão de usuários administradores (listagem, criação, edição e status com proteção do último ADMIN ativo).
- [✅] Permissões (papéis e permissões configuráveis; UI envia `roles` conforme DTO da API, teste de regressão e CI passaram; publicada em `6002e46`).
- [🟡] Notificações (templates HTML/texto configuráveis e sanitizados em `SettingsPage`, mas envio SMTP real em produção não homologado).
- [✅] Configurações gerais (`SettingsPage` persistindo dados do site e integrações).
- [✅] Relatórios existentes (`ReportsPage` com filtros e exportação endurecida em `ca88aaf`).
- [✅] Upload de arquivos (validado na VPS QA com login 201, upload 201 e leitura WebP 200).
- [✅] Publicação de conteúdos (status `ACTIVE`/`DRAFT` funcionando para catálogo, posts e eventos).
- [✅] Persistência (integrada ao PostgreSQL via `/api/v1/admin/*`).
- [✅] Validação de formulários (limites de tamanho adicionados nas telas de posts, eventos, CRM e ajuste de estoque).
- [✅] Tratamento de erros (mensagens amigáveis nos editores e login).
- [🟡] Fluxos de edição (tabelas e modal principais ajustados para 360px; testes em aparelhos físicos não realizados).
- [✅] Consistência com a loja pública (ambos consomem o mesmo banco e `SiteConfiguration`).

### H. SEGURANÇA E SANITIZAÇÃO (52 ✅ · 2 🟡 — 96,3%)

#### Controles gerais

- [🟡] Sanitização de todos os formulários públicos (principais formulários cobertos por `cbc132e`/`277fc6d`/`ca88aaf`; auditoria campo a campo exaustiva não foi concluída para cada controle secundário).
- [🟡] Sanitização de formulários administrativos (produtos, posts, eventos, configurações e templates sanitizados; sem matriz campo a campo de 100% das telas Admin).
- [✅] Validação no frontend (CPF/CNPJ algorítmico, campos de perfil coerentes com API e limites de tamanho nas telas revistas).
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
- [✅] Proteção contra SSRF (bloqueio de hosts/IPs privados, loopback e faixas reservadas coberto por testes).
- [✅] Proteção contra IDOR em cotações públicas (GET requer token assinado vinculado à cotação; Admin exige sessão/permissões).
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
- [✅] CSP (políticas para Admin e Storefront definidas e verificadas na publicação).
- [✅] Proteção contra clickjacking (`X-Frame-Options: DENY` no Admin, `SAMEORIGIN` no Storefront e `frame-ancestors`).
- [✅] Headers específicos do Admin (`Content-Security-Policy: frame-ancestors 'none'`, `X-Frame-Options: DENY` e `Permissions-Policy` verificados ao vivo em `/admin/`).
- [✅] Helmet ativo no NestJS (`apps/api/src/main.ts`).
- [✅] CORS configurado com allowlist exata (`APP_ORIGIN`, `ADMIN_ORIGIN`) e credenciais controladas.
- [✅] Contas DEV protegidas (senhas trocadas em produção, sessões antigas revogadas, credenciais removidas da interface pública).
- [✅] Ausência de credenciais de teste no build público (verificado em `auth-flow-card.tsx` com `NODE_ENV === 'development'`).
- [✅] Auditoria de dependências (`pnpm audit --prod` sem vulnerabilidades conhecidas).
- [✅] Segurança dos containers (usuários não-root nos containers de runtime, sem Docker socket nas apps de negócio).
- [✅] Proteção do banco (sem porta pública, rede interna isolada, sem segredos no Git).

#### Pendências de segurança identificadas recentemente

- [✅] Correção da vulnerabilidade de leitura de sessões públicas do CRM (`2f58653`, `c69ff6b`).
- [✅] Token seguro de sessão do CRM (HMAC-SHA256 vinculado ao `publicId` com expiração de 30 dias e fallback compatível com `COOKIE_SECRET >= 16`).
- [✅] Integração do token entre frontend e backend (Bearer no `GET`, token no JSON do `POST`, `nort-chat-floating.tsx`).
- [✅] Proteção de leitura e escrita do histórico (POST só atualiza lead existente se o token validar; caso contrário cria novo UUID).
- [✅] Tratamento seguro das sessões antigas (sessão antiga sem token não lê nem sobrescreve lead existente).
- [✅] Proteção contra tokens inválidos e expirados (comparação timing-safe e retorno vazio sem vazar dados).
- [✅] Rate limit específico de alteração de senha (`5/min/IP` em `account.controller.ts`).
- [✅] Headers de segurança do Admin (`apps/admin/nginx.conf` aplicado e conferido ao vivo em `https://comercialdonorte.com.br/admin/`).
- [✅] Token dedicado para consulta pública de cotação implementado e validado; sem token válido a rota retorna 401.
- [✅] Verificação das contas DEV (proteção ativa em produção e remoção de credenciais hardcoded da interface).
- [✅] Testes integrados dessas correções (`crm-session-security.spec.ts`, `crm.controller.spec.ts`, `account-rate-limit.spec.ts`, `input-boundaries.spec.ts`, `email-renderer.spec.ts` + E2E no CI).
- [✅] Commit (`2f58653`, `a66e70d`, `c69ff6b`, `ca88aaf`).
- [✅] Push (`origin/main` atualizado até `ca88aaf`).
- [✅] CI (run `49339118965` verde).
- [✅] Deploy (run `49340430450` verde).
- [✅] Validação em produção (verificada ao vivo em `https://comercialdonorte.com.br/`).

### I. SEO TÉCNICO (30 ✅ · 4 🟡 · 1 🔒 — 85,7%)

> **Estado validado em 14/12/2026:** SEO técnico integrado e publicado. Home, loja, categoria, produto e marca retornam 200; canonicals absolutas e metadados foram conferidos. Sitemap, robots e manifest respondem 200; Admin/API têm `noindex`; domínio legado redireciona 308.

- [✅] Agente SEO Specialist global criado e ativo.
- [✅] Auditoria SEO documentada em `docs/seo-architecture.md`.
- [🟡] Favicon oficial: arquivos públicos respondem 200; configuração administrativa `faviconPath` permanece vazia.
- [✅] Identidade visual nos resultados de busca.
- [✅] Títulos por página e título padrão.
- [✅] Meta descriptions limpas nas páginas públicas.
- [✅] Canonical absoluta validada em Home, loja, categoria, produto e marca.
- [✅] Open Graph nas páginas públicas verificadas.
- [✅] Twitter Cards nas páginas públicas verificadas.
- [✅] Apple Touch Icon disponível.
- [✅] Manifest retorna HTTP 200.
- [✅] Robots.txt retorna HTTP 200 e exclui rotas administrativas/privadas.
- [✅] Sitemap retorna HTTP 200 e lista rotas públicas canônicas.
- [✅] Indexabilidade da Home verificada.
- [✅] Indexabilidade do catálogo verificada.
- [✅] Metadados e canonical de produtos verificados.
- [✅] Metadados e dados estruturados de categorias verificados.
- [✅] Metadados e dados estruturados de marcas verificados.
- [✅] Posts publicados com metadados e inclusão no sitemap.
- [🟡] Eventos com rota/sitemap ativos; datas ISO reais ausentes nos conteúdos demonstrativos, limitando Event Schema.
- [✅] URLs amigáveis para catálogo, marcas, categorias, segmentos, posts e eventos.
- [🟡] Alt text presente em componentes principais; auditoria completa de todas as imagens ainda não concluída.
- [✅] Headings semânticos presentes nas páginas públicas verificadas.
- [✅] Breadcrumbs e `BreadcrumbList` nas páginas aplicáveis.
- [✅] Links internos entre menu, rodapé, carrosséis e páginas relacionadas.
- [✅] Dados estruturados JSON-LD presentes em produção.
- [✅] JSON-LD validado em páginas públicas aplicáveis.
- [✅] Organization Schema sem inventar identidade/endereço legal.
- [✅] Product Schema sem preço fictício.
- [✅] Article Schema publicado.
- [🟡] Event Schema implementado, mas dados demonstrativos sem data ISO não permitem rich result completo.
- [🔒] LocalBusiness depende de dados oficiais de CNPJ, endereço e horários.
- [✅] Admin e API fora da indexação via `noindex`.
- [✅] HTML público sem referências localhost.
- [✅] Domínio legado redireciona 308 preservando path e query.

### J. GOOGLE RANKING E PRESENÇA DIGITAL (1 ✅ · 5 🟡 · 8 🔒 · 2 ⏸️ · 1 ➖ — 7,1%)

> Resultados de posição no Google dependem do buscador, tempo de rastreamento e concorrência; este bloco separa preparo técnico de ações externas.

- [🟡] Pesquisa de palavras-chave (clusters iniciais por categoria/segmento/produto documentados; medição contínua de SERP não existe).
- [✅] Análise inicial de concorrentes e estratégia local documentadas; monitoramento contínuo de SERP é evolução.
- [🟡] Estratégia de posicionamento orgânico (diretrizes White Hat documentadas; execução contínua depende de conteúdo aprovado).
- [🔒] SEO local (depende de confirmação oficial de NAP das 6 unidades e Google Business Profile).
- [🔒] Google Business Profile (depende de acesso/gestão da conta do cliente).
- [🔒] Google Search Console (depende de conta Google do responsável/cliente para criar propriedade).
- [🔒] Propriedade do domínio verificada (depende do acesso do cliente ao Search Console e da verificação da propriedade).
- [🔒] Sitemap enviado ao Google (sitemap público está disponível; submissão depende do acesso do cliente ao Search Console).
- [🔒] Indexação monitorada (depende do Search Console ativo pós-publicação).
- [🟡] Páginas estratégicas de segmentos, marcas, categorias, posts e eventos publicadas; confirmação de conteúdo e desempenho orgânico ainda pendente.
- [🟡] Estratégia de conteúdo (`Explica Aí Nort` estruturado; pauta, autoria e publicações dependem de aprovação editorial).
- [⏸️] Autoridade temática (trabalho contínuo pós-lançamento).
- [⏸️] Backlinks legítimos (trabalho contínuo off-page pós-lançamento).
- [🔒] Monitoramento de posicionamento (depende do Search Console).
- [🔒] Google Analytics, quando autorizado (depende de decisão do responsável, ID GA4 e adequação LGPD/cookies).
- [➖] Merchant Center, quando aplicável (fora da Fase 1 sem preço fixo/checkout na maioria do catálogo).
- [🟡] Estratégia de conversão orgânica (fluxo catálogo → cotação/WhatsApp publicado; resultado comercial aguarda homologação).

### K. PERFORMANCE E OTIMIZAÇÃO DE IMAGENS (26 ✅ · 7 🟡 · 1 ❌ — 76,5%)

> Otimizações de assets, `next/image`, lazy loading e code-splitting estão publicadas. Lighthouse 13.8.0 mobile em produção: cache frio Performance 80/LCP 3,4 s; aquecido Performance 90/LCP 2,1 s. SEO 100 em ambas; PSI/CrUX sem dado de campo (429 quota zero) e INP não medido.

- [✅] Inventário de imagens (realizado e registrado em `docs/seo-architecture.md` com backup fora do Git).
- [✅] Compressão de imagens e assets públicos implementada.
- [✅] WebP configurado no runtime de imagens.
- [✅] AVIF configurado no runtime de imagens.
- [✅] Sharp disponível no pipeline de upload/otimização.
- [✅] Next.js Image configurado para imagens compatíveis; mídia `/storage/` segue servida de forma apropriada.
- [✅] Otimização de banners publicada.
- [✅] Otimização das imagens de produtos (729 produtos em produção já possuem variantes WebP 480/960/1440 em `/storage/uploads/`).
- [✅] Otimização dos arquivos públicos publicada (redução documentada de 131,74 MB para 20,02 MB).
- [✅] Variantes responsivas para produtos e banners configuradas.
- [✅] `srcset` gerado pelo `next/image` nos componentes aplicáveis.
- [✅] `sizes` configurado nos heros/carrosséis.
- [✅] Lazy loading aplicado às imagens abaixo da dobra.
- [✅] Imagem LCP priorizada no primeiro slide do hero.
- [✅] Vídeos grandes substituídos/otimizados, conforme inventário registrado.
- [🟡] Otimização de fontes (fontes WOFF2 foram otimizadas; `design-system.css` não está ligado ao app e a fonte do tema ainda requer decisão visual).
- [✅] WOFF2 otimizadas e publicadas.
- [✅] Otimização JavaScript publicada (code splitting SSR dos widgets abaixo da dobra e sem prompt automático de GPS).
- [🟡] Otimização de CSS (CSS manual e Tailwind coexistem; a base visual futura ainda não foi migrada para o design system).
- [✅] Redução dos bundles de Admin e Storefront publicada.
- [✅] Code splitting com SSR dos widgets abaixo da dobra publicado.
- [🟡] Cache (mídias `/storage/` têm cache de 7 dias; diferença de LCP entre cache frio e aquecido requer acompanhamento).
- [✅] Compressão HTTP (`encode zstd gzip` ativo no Caddy em produção).
- [✅] Redução do peso total das páginas publicada; medições de produção atualizadas.
- [🟡] Otimização mobile (Home alcança Performance 90 em cache aquecido, mas 80 em frio).
- [✅] Otimização desktop incluída no pacote publicado; validação desta rodada concentrou-se em mobile.
- [🟡] LCP mobile: cache frio 3,4 s e aquecido 2,1 s; meta ≤2,5 s não está estável em frio.
- [🟡] INP (TBT em desktop caiu para 0–20 ms em lab; sem medição real de campo/CrUX).
- [✅] CLS (medido entre `0,001` e `0,006`, bem dentro da meta `< 0,1`).
- [✅] Lighthouse 13.8.0 medido em produção em cache frio e aquecido.
- [❌] PageSpeed Insights/CrUX indisponível por HTTP 429/quota zero; sem medição de INP de campo.
- [🟡] Comparação antes/depois (Lighthouse produção comparou cache frio e aquecido; LCP varia 3,4 s/2,1 s e não há CrUX/INP de campo).
- [✅] Testes de regressão SEO/imagem no CI e E2E mobile isolado aprovado (16/16).
- [✅] Otimizações publicadas em produção e rotas-chave verificadas.

### L. BACKUPS E RECUPERAÇÃO (9 ✅ · 3 🟡 · 3 ❌ · 1 🔒 — 56,3%)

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
- [🟡] Proposta de RPO documentada: até 24 h, condicionada ao backup diário; sem cópia externa/alerta e sem simulado.
- [🟡] Proposta de RTO documentada: 30–60 min em falha lógica e 2–4 h em perda do host; estimativas sem exercício prático.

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

### N. QA E HOMOLOGAÇÃO (19 ✅ · 7 🟡 · 1 ❌ — 70,4%)

- [✅] Testes unitários (Vitest em Storefront, Admin, API e Packages aprovados no CI).
- [✅] Testes de integração (executados no CI com PostgreSQL 17 efêmero).
- [✅] Testes E2E (Playwright isolado 16/16, incluindo 360px/a11y, + API E2E 7 arquivos / 27 testes no CI).
- [✅] Testes de API (`forms-security.spec.ts`, `crm-session-security.spec.ts`, `input-boundaries.spec.ts` e suítes de módulos).
- [✅] Testes automatizados de frontend executados no CI e em validação isolada; suíte E2E de acessibilidade/mobile incluída no `test:e2e:isolated` (16/16 aprovados nesta rodada).
- [✅] Testes do Admin (18 arquivos de teste aprovados).
- [✅] Testes PostgreSQL (idempotência concorrente, backup/restore e API E2E no CI).
- [✅] Testes de segurança (guards/session reais, matriz RBAC, CORS, CRM e payloads cobertos por suítes integradas no CI).
- [✅] Testes de sanitização (`input-sanitization.spec.ts`, `html-sanitizer.spec.ts`, `product-form.spec.tsx`, `email-renderer.spec.ts`).
- [✅] Testes de autenticação (login, logout, 401/403, refresh e handoff validados).
- [✅] Testes de permissões (matriz automatizada em 13 rotas Admin, com 401/403 e acesso autorizado).
- [✅] Testes de CRM (`crm-session-security.spec.ts`, `crm.controller.spec.ts`, `crm.service.spec.ts` aprovados).
- [✅] Testes de cotação (idempotência, criação, máscara de telefone e página de confirmação validados).
- [✅] Testes de uploads (validação de SVG bloqueado, tamanho, storage e reteste real na VPS QA).
- [✅] Testes de persistência (dados e arquivos preservados entre deploys e backups).
- [✅] Testes de backup (`pnpm test:backup` no CI e verificação manual na VPS).
- [✅] Testes de recuperação (restore validado em banco descartável e QA na VPS).
- [🟡] Testes de rollback (`reconcile-release.sh` validado; falta ensaio controlado de falha automática em `deploy-release.sh`).
- [✅] Testes de SEO (`seo.spec.ts`, `robots-sitemap.spec.ts` e testes de imagem integrados e aprovados na `main`).
- [🟡] Testes de performance (Lighthouse mobile frio/aquecido em produção; cache frio ainda excede a meta de LCP).
- [🟡] Testes mobile (Playwright isolado 360px passou; aparelhos físicos não foram testados).
- [🟡] Testes desktop (fluxos principais validados no CI/E2E; falta homologação final).
- [🟡] Testes de acessibilidade (Playwright checa landmarks, headings, alt, labels, foco e overflow; auditoria WCAG/leitor de tela pendente).
- [🟡] Testes de carga em ambiente isolado (smoke contra fixture local executado; teste com PostgreSQL/app completo ainda não executado).
- [✅] Testes de regressão (executados a cada push pelo `.github/workflows/ci.yml`).
- [❌] Homologação dos fluxos essenciais (validação de ponta a ponta com equipe comercial/cliente não realizada).
- [🟡] Validação final em produção (rotas, auth, segurança e mídia verificadas; conteúdo comercial/legal e homologação formal ainda pendentes).

### O. LGPD E PRIVACIDADE (4 ✅ · 4 🟡 · 4 🔒 — 33,3%)

- [🔒] Política de privacidade (rota técnica existe; conteúdo oficial depende de razão social/CNPJ, contato do encarregado quando aplicável e texto aprovado).
- [🔒] Termos de uso (rota técnica existe; conteúdo oficial aguarda aprovação jurídica/cliente).
- [✅] Preferências de cookies (banner implementado; texto de política jurídica depende de aprovação e permanece parcial abaixo).
- [🟡] Tratamento de dados pessoais (mapeado em `docs/security/lgpd-data-map.md`, ainda sem revisão jurídica final).
- [✅] Proteção dos dados de clientes (criptografia em trânsito, senhas Argon2id, telefone mascarado em rotas públicas e banco privado).
- [✅] Controle de permissões (acesso administrativo restrito por RBAC e sessão).
- [✅] Consentimento, quando aplicável (banner captura preferências e sincroniza ao perfil quando autenticado).
- [🔒] Retenção de dados (prazos formais dependem de definição jurídica e do cliente).
- [🟡] Direitos dos titulares (rota e UI de solicitação existem; anonimização segue desativada até aprovação da política/retenção).
- [🟡] Procedimentos de exclusão e anonimização (API e UI existem, mas a ação irreversível permanece desabilitada até aprovação jurídica).
- [🔒] Integração com ferramentas de analytics (bloqueada até aprovação do responsável e adequação de consentimento).
- [🟡] Documentação de privacidade (`docs/security/lgpd-data-map.md` criada, aguardando revisão jurídica antes do go-live).

### P. DOCUMENTAÇÃO E CONTINUIDADE (20 ✅ — 100,0%)

- [✅] README atualizado com arquitetura atual, estado e manual rápido do Admin.
- [✅] AGENTS.md atualizado (regras consolidadas de `main`, Project 3 e VPS Hostinger).
- [✅] Roadmap atualizado (`docs/roadmap.md` com histórico e commits até `ca88aaf`).
- [✅] Checklist oficial atualizado (este documento consolidado em `.MD/CHECKLIST.md`).
- [✅] Documentação da arquitetura (descrita em `README.md` e `docs/memory-ai.md`).
- [✅] Documentação da infraestrutura (`ops/hostinger/README.md`).
- [✅] Documentação do banco (`prisma/schema.prisma`, migrations e registros em `roadmap.md`).
- [✅] Documentação da API (OpenAPI 3.0 publicada em `/api/v1/admin/docs`, 131 paths e 74 schemas; sessão e `settings.manage` exigidos; JSON documenta endpoints, DTOs, parâmetros, respostas, auth, erros e validação. CI e 9 testes focados passaram; sem rota pública).
- [✅] Documentação do Admin (manual prático de uso incluído no README).
- [✅] Documentação de segurança (`docs/security/threat-model.md` registra as correções e riscos residuais).
- [✅] Documentação de SEO disponível em `docs/seo-architecture.md` e `docs/seo-google-setup.md`.
- [✅] Documentação de performance atualizada com medições frias/aquecidas em `roadmap.md` e Checklist Master.
- [✅] Documentação de testes (suites, scripts e CI documentados no workflow e roadmap).
- [✅] Documentação de CI/CD (`ops/hostinger/README.md` + `.github/workflows/*.yml`).
- [✅] Documentação de backup (`ops/hostinger/README.md` + `backup.sh`).
- [✅] Documentação de rollback (`ops/hostinger/README.md` + `deploy-release.sh` + `reconcile-release.sh`).
- [✅] Manual de manutenção, recuperação, publicação e rotina editorial no README e `ops/hostinger/README.md`.
- [✅] Procedimentos para novos agentes (`AGENTS.md`, `docs/memory-ai.md` e regra de atualização contínua deste checklist).
- [✅] Registro das decisões técnicas (`docs/memory-ai.md`).
- [✅] Registro das pendências (consolidado abaixo e no `docs/roadmap.md`).

---

## Separação oficial do escopo comercial (Fase 1 vs Evoluções)

- **Requisitos obrigatórios da entrega atual (Fase 1):** catálogo ativo com busca, filtros, marcas, categorias, segmentos, blog, eventos, chat Nort integrado ao CRM, carrinho e envio de cotação, painel administrativo funcional, segurança dos formulários e sessões, SEO técnico básico e publicação estável no domínio oficial com dados reais aprovados e textos legais mínimos (LGPD).
- **Pendências técnicas ainda abertas:** estabilizar LCP em cache frio; testar restauração completa de host; definir/implementar métricas locais de CPU/RAM/disco e alertas sem serviço externo; documentar backup de configuração operacional não secreta; medir capacidade da VPS antes de definir limites de container; rodar o CI completo para esta atualização (local sem PostgreSQL).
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
| 1. Estabilizar LCP em cache frio | Investigar render delay e imagens hero após code-splitting; medir repetidamente com perfil mobile comparável | LCP foi 3,4 s frio e 2,1 s aquecido, com PSI/CrUX sem dados | Front/SEO | Não | Medições repetíveis; CrUX só quando houver volume de campo | LCP ≤2,5 s também em cache frio sem regressão visual | Não |
| 2. Dados comerciais e catálogo definitivo | Revisar 32 produtos `DRAFT/RED`, remover rótulos "(demonstração)" em banners/configurações e confirmar 6 lojas, telefones, WhatsApp, horários, blog e eventos | Dados definitivos aguardam conferência com o cliente | Conteúdo / Will | Não | Confirmação oficial dos dados pela Comercial do Norte | Zero textos "(demonstração)" em produção, 32 produtos tratados e lojas/contatos validados | Sim (Cliente + Will) |
| 3. Homologação legal e política de privacidade | Preencher identidade jurídica, contato de encarregado quando aplicável, política, termos e prazos de retenção; revisar banner de consentimento | Rotas e interface técnica existem, mas textos oficiais e regra de retenção dependem de validação jurídica | Cliente/Will | Não | Dados oficiais e aprovação jurídica | Textos aprovados publicados; regras de retenção definidas; exclusão só habilitada após aprovação | Sim (Cliente + Will) |
| 4. Ativar recuperação de senha por e-mail | Configurar remetente, destinatário e SMTP aprovados e validar entrega em caixa controlada | Em produção o SMTP está desativado; interface mostra indisponibilidade real | Cliente/Will + Back | Não | Provedor/endereço/credenciais SMTP e e-mail oficial de vendas | Teste controlado entrega mensagem real sem expor token; capabilities habilitadas | Sim (Cliente + Will) |
| 5. Configuração de Google | Verificar propriedade, enviar sitemap e validar Business Profile com dados NAP oficiais | Depende de acesso à conta Google e dados oficiais das unidades | SEO + Cliente | Não | Search Console/Business Profile e NAP aprovado | Propriedade verificada, sitemap enviado e perfil atualizado | Sim (Cliente + Will) |
| 6. Homologação comercial | Validar catálogo, cotação, CRM/WhatsApp, conteúdo, mobile e operação com equipe comercial | Requer decisão e aceite do cliente, não é execução técnica automática | QA + Comercial | Não | Dados oficiais e conteúdos aprovados | Aceite formal e lista de ajustes assinados | Sim (Will + Cliente) |

### P1 — Normal

| Pendência | O que falta | Por que falta | Agente responsável | Em andamento? | Dependência | Critério de conclusão | Depende de Will ou cliente? |
|---|---|---|---|---|---|---|---|
| 7. Estabilidade do LCP frio | Reduzir render delay observado de 646–768 ms e repetir laboratório frio | Variação fria/aquecida ainda não está dentro da meta em todas as amostras | Front/SEO | Não | Ajustes de carregamento e medição repetível | LCP frio ≤2,5 s em execuções comparáveis | Não |
| 8. Verificação em dispositivos físicos | Conferir Admin, chat e vitrine em aparelhos reais após aprovação de horário/dispositivos | E2E 360px passou em Chromium isolado; não substitui aparelho físico | QA | Não | Dispositivos e disponibilidade de teste | Sem overflow/corte e fluxos navegáveis em dispositivos alvo | Sim (cliente disponibiliza dispositivos, se necessário) |
| 9. Exercício de recuperação total do host | Ensaiar reconstrução e restore em ambiente isolado compatível, sem escrever em produção | Banco e mídias foram testados em QA, mas perda total do host não foi ensaiada | DB/Ops/QA | Não | Ambiente isolado e snapshot de teste | Procedimento cronometrado e contagens/checksums conferidos | Não |
| 10. Medição de capacidade e limites da VPS | Recolher CPU/RAM/disco e consumo de pico; dimensionar logs/containers com margem | SSH somente leitura foi negado nesta revisão; não há métricas atuais para definir limites sem risco de OOM | Ops | Não | Acesso SSH pelo fluxo autorizado | Medições registradas e limites validados sem afetar produção | Sim (acesso operacional) |
| 11. Monitoramento local de falhas e recursos | Implementar coleta/limiares locais para timer, backup, disco, CPU/RAM e SSL; registrar alertas em journal sem contratar serviço | Health timer existe, mas sem coleta contínua ou notificação | Ops | Não | Acesso à VPS e limites aprovados após medição | Falha simulada gera alerta local com instrução de recuperação | Sim (acesso operacional) |
| 12. Carga isolada com API/PostgreSQL reais | Executar smoke em ambiente efêmero com banco descartável e limites seguros | Teste anterior foi contra fixture local; produção explicitamente protegida contra carga | QA/DB | Não | PostgreSQL efêmero no CI | Relatório de latência/erros sem tocar produção | Não |
| 13. API OpenAPI/Swagger | Publicar referência de endpoints/DTOs e política de autenticação | Contratos documentados em código, mas sem especificação OpenAPI publicada | Back | Não | Revisão e versionamento de contrato | OpenAPI atualizada no repositório | Não |
| 14. Retenção automatizada de backup | Definir janela de retenção e implementar limpeza limitada com dry-run/manifesto, sem apagar cópias existentes antes de aprovação | Não há expurgo automático; política sugerida depende de espaço livre real e autorização para remoções futuras | Ops | Não | Medição de disco e aprovação da política | Retenção testada em staging, sem tocar nas cópias existentes | Sim (aprovar política de remoção) |
| 15. Backup da configuração operacional | Arquivar configuração não secreta versionada (Caddyfile/units) e documentar restore; manter secrets apenas no Vault | Backup atual cobre banco e mídias, não arquivo de configuração operacional no host | Ops | Não | Acesso à VPS; sem copiar secrets | Caddy/units recuperáveis de versão conhecida | Sim (acesso operacional) |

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
- [✅] S19 — Footer / Contatos, links e redes sociais *(links para `/termos` e `/privacidade` corrigidos e publicados; textos oficiais aguardam aprovação jurídica)*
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
- [✅] S3 — Editor visual da vitrine *(botão do Admin aponta para a URL de produção via `VITE_STOREFRONT_URL`; links internos validados)*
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
- [✅] Ajustes finais responsivos para computador, tablet e celular, incluindo tabela Admin e modal do chat testados em 360 px; aparelhos físicos seguem pendentes em QA.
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
- [✅] Configurações iniciais de SEO e otimização do site *(integradas e publicadas; ver Área I e `docs/seo-architecture.md`)*
- [🟡] Testar o envio de cotações até o atendimento comercial *(API/idempotência e fluxo técnico validados isoladamente; SMTP e homologação comercial aguardam configuração e aceite)*
- [🟡] Testar o chat Nort e o encaminhamento pelo WhatsApp/CRM *(contratos e integração técnica validados; validação operacional pelo time comercial pendente)*
- [🟡] Testar a edição e publicação pelo painel administrativo *(rotas e telas validadas; conteúdo e publicação de dados demonstrativos aguardam aprovação)*
- [✅] Testar menus, links, filtros, formulários e botões *(suítes automatizadas, CI e smoke de produção; ver Área N)*
- [🟡] Revisar navegação no celular e em diferentes navegadores *(E2E Chromium 360px passou; aparelhos físicos ainda não conferidos)*
- [🟡] Executar testes completos na versão final *(CI verde; execução local completa exige PostgreSQL, indisponível nesta máquina; ver Área N)*
- [✅] Corrigir os erros encontrados nas validações concluídas *(sem regressão crítica aberta; limitações restantes estão registradas nas Áreas I, K, L, N e O)*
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
- [✅] Publicação da versão técnica atual *(código integrado, CI/CD aprovado e produção verificada; conteúdo comercial/legal aguarda homologação)*
- [🟡] Testes e conferências após a publicação *(smoke em produção e regressões técnicas verificados; Lighthouse frio/aquecido registrado; homologação de conteúdo e dispositivo físico pendente)*

#### 5.3 — Entrega e lançamento
- [🔒] Organização dos acessos da equipe
- [❌] Treinamento sobre cadastro e edição de produtos
- [❌] Orientação sobre gerenciamento de conteúdo e cotações
- [✅] Documentação básica de utilização *(manual rápido no README e procedimentos operacionais em `ops/hostinger/README.md`)*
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
