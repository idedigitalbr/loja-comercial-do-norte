# Guia de SEO, Conteúdo e Presença Google — Comercial do Norte

> Documento operacional para o time e para o responsável (Will).
> Domínio oficial: **https://comercialdonorte.com.br**
> Regra de verdade: nenhuma métrica de volume de busca, posição em ranking, CNPJ ou endereço não confirmado foi inventada neste guia.

---

## 1. Pesquisa de Palavras-Chave (Belém / Pará)

> Sem ferramenta paga conectada (Semrush/Ahrefs/Google Ads Keyword Planner), os termos abaixo são organizados por **intenção real de busca** e **aderência ao catálogo ativo**, sem estimativas numéricas inventadas.

### 1.1 Clusters por Categoria e Produto

| Cluster | Intenção | Palavras-chave foco (Belém / PA) | Página de destino no site |
|---|---|---|---|
| **Embalagens & Delivery** | Comercial / Cotação | embalagens para delivery belém, caixa de pizza belém, marmita descartável atacado belém, potes plásticos com tampa belém | `/categoria/embalagens`, `/categoria/potes-marmitas-plasticas-e-tampas` |
| **Descartáveis** | Comercial / Atacado | descartáveis atacado belém, copos descartáveis belém, talheres descartáveis strawplast belém, canudos sachê belém | `/categoria/descartaveis`, `/categoria/copos` |
| **Artigos para Festa** | Varejo / Eventos | artigos para festa belém, velas de aniversário curifest belém, cake board mdf belém, balões e descartáveis festa belém | `/categoria/artigos-para-festa` |
| **Confeitaria & Doces** | Nicho / B2B | embalagens para confeitaria belém, embalagens para doces e bolos belém, doces e bomboniere atacado belém | `/categoria/doces-e-bomboniere`, `/eventos/workshops/aulas-confeitaria` |
| **Sacos, Sacolas & Bobinas** | B2B / Supermercado | sacolas plásticas atacado belém, bobina picotada fundo estrela belém, filme pvc e alumínio belém | `/categoria/sacos-e-sacolas`, `/categoria/filme-e-aluminio` |
| **Limpeza Profissional** | B2B / Institucional | produtos de limpeza atacado belém, limpeza profissional para restaurantes belém | `/categoria/limpeza-profissional` (ou `/loja?q=limpeza`) |

### 1.2 Clusters por Segmento de Negócio

| Segmento | Termos locais (Belém / Ananindeua / PA) | Rota alvo |
|---|---|---|
| **Pizzarias** | caixa de pizza atacado belém, embalagem para pizzaria pará | `/segmento/pizzarias` (ou `/segmentos`) |
| **Lanchonetes & Hamburguerias** | embalagem para hambúrguer belém, guardanapo e sachê atacado belém | `/segmento/lanchonetes` |
| **Padarias & Confeitarias** | embalagem para padaria belém, pote para bolo no pote belém | `/segmento/padarias`, `/segmento/confeitaria` |
| **Açaí & Sorveterias** | copo e tampa para açaí belém, colher descartável açaí belém | `/segmento/acai` |
| **Delivery & Restaurantes** | fornecedor de embalagens delivery belém, marmitex atacado pará | `/segmento/delivery` |

---

## 2. Análise de Concorrentes Reais (Busca Web Pública em Belém/PA)

Levantamento feito em busca web pública e inspeção técnica direta (somente GET) em 14/12/2026:

| Concorrente | URL real | Padrões técnicos observados | Padrões de conteúdo e posicionamento | Oportunidade para Comercial do Norte |
|---|---|---|---|---|
| **Dos Plásticos** | `https://dosplasticos.com.br/` | WordPress 7.1.3, canonical configurada, meta description com CTA de orçamento via WhatsApp, JSON-LD presente. | Forte apelo local ("em Belém desde 2008"), catálogo com marcas conhecidas (Strawplast, Galvanotek, Fasapel) e foco em delivery/confeitaria. | Superar em velocidade mobile, schema `Product` limpo, página de **segmentos** e **workshops gratuitos de confeitaria** (diferencial real). |
| **Pactual Distribuidora** | `https://pactualdistribuidora.com.br/` | Canonical configurada, meta description focada em Belém e Ananindeua, JSON-LD presente. | Posicionamento claro em atacado e varejo (embalagens, descartáveis, limpeza e hospitalar) com cotação via WhatsApp. | Explorar conteúdo educativo (`Explica Aí Nort!`) e páginas ricas por categoria/marca para capturar buscas de cauda longa. |
| **Sacotex Distribuidora** | `https://sacotexdistribuidora.com.br/` | WordPress 6.9.12, **sem meta description** na Home, **sem JSON-LD** (`application/ld+json` ausente) e erro de digitação no `<title>` ("material descativável"). | Foco em indústria/distribuição paraense (isopor, alumínio, copos, hamburgueiras). | Vantagem imediata para a Comercial do Norte: SEO técnico completo (`SEO 100` no Lighthouse), JSON-LD estruturado e UX moderna de sacola de cotação. |
| **Festa Color** | `https://festacolor.com.br/` | Site institucional com canais de orçamento. | Tradição local em artigos para festa e confeitaria em Belém. | Unir catálogo + eventos/aulas práticas de confeitaria no mesmo domínio (`comercialdonorte.com.br`). |
| **Polar Distribuidora** | `https://polardistribuidora.com.br/` | Site institucional focado em atendimento B2B. | Embalagens para confeitaria, personalizados para doces e insumos para sorveterias. | Capturar buscas de insumos/embalagens para confeitaria e açaí com fichas de produto e guias práticos. |

---

## 3. Estratégia de Conteúdo (`Explica Aí Nort!`) e Links Internos

### 3.1 Pilares de Conteúdo (White Hat, útil para o cliente B2B/B2C)

1. **Guias de escolha de embalagem:** ex. *"Como escolher a caixa de pizza ideal para delivery sem amassar"*, *"Qual copo e tampa usar para açaí e bebidas geladas"*.
2. **Calculadoras e rendimento no negócio:** ex. *"Quantos descartáveis comprar para um evento de 100 pessoas"*, *"Como reduzir custos de embalagem no delivery em Belém"*.
3. **Confeitaria na prática (ligado aos workshops):** ex. *"Tipos de cake board e formas para bolos profissionais"*, conectando artigos com `/eventos/workshops/aulas-confeitaria`.

### 3.2 Plano de Links Internos

- **Cada post do `Explica Aí Nort!` (`/post/[slug]`) deve conter:**
  - 2 a 4 links contextuais para **categorias/produtos reais** citados no texto (`/categoria/...`, `/produto/...`);
  - 1 link para o **segmento correspondente** (`/segmentos` ou `/segmento/...`);
  - 1 CTA claro para **montar cotação** (`/loja`).
- **Páginas de categoria (`/categoria/[slug]`):** ligar para categorias irmãs (ex: `copos` <-> `descartaveis`, `embalagens` <-> `potes-marmitas-plasticas-e-tampas`) e marcas principais (`/marca/[slug]`).
- **Home:** os widgets de Categorias, Marcas, Segmentos, Eventos e Explica Aí Nort já distribuem autoridade interna diretamente da raiz (`/`).

---

## 4. Checklist de SEO Local (6 Unidades — Campos Pendentes de Confirmação)

> **Regra de ouro:** o **NAP** (*Name, Address, Phone* = Nome, Endereço, Telefone) precisa ser **100% idêntico** no site, no Google Business Profile (Perfil da Empresa no Google) e nas redes sociais. Campos marcados como `[PENDENTE]` **não devem ser inventados**.

| Unidade (referência interna) | Nome oficial no Google | Endereço completo + CEP | Telefone / WhatsApp oficial | Horário de funcionamento | CNPJ da unidade (se aplicável) |
|---|---|---|---|---|---|
| Unidade 1 — Jurunas | `[PENDENTE confirmar nome padrão]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE]` |
| Unidade 2 — São Brás | `[PENDENTE confirmar nome padrão]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE]` |
| Unidade 3 — `[PENDENTE bairro]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE]` |
| Unidade 4 — `[PENDENTE bairro]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE]` |
| Unidade 5 — `[PENDENTE bairro]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE]` |
| Unidade 6 — `[PENDENTE bairro]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE confirmar]` | `[PENDENTE]` |

**Checklist técnico de SEO local:**
- [ ] Confirmar com o cliente a lista oficial das 6 unidades (Nome, Endereço com CEP, Telefone/WhatsApp, Horário).
- [ ] Atualizar as unidades no Admin/banco para que o rodapé e o mapa exibam exatamente o NAP oficial.
- [ ] Quando o NAP estiver confirmado, habilitar `LocalBusiness` / `Store` no JSON-LD (`lib/seo/structured-data.ts`).
- [ ] Corrigir no Admin o caminho de logo `/storage/uploads/seed-brand/logo.webp` (atualmente retorna 404 em produção) para um arquivo válido existente no `/storage/` ou `/assets/`.

---

## 5. Passo a Passo Visual para o Will

### 5.1 Google Search Console (GSC)

1. Acesse **[search.google.com/search-console](https://search.google.com/search-console)** com a conta Google oficial da empresa.
2. No canto superior esquerdo, clique no seletor de propriedade -> **`+ Adicionar propriedade`**.
3. Escolha o card da esquerda: **`Domínio`** -> digite `comercialdonorte.com.br` (sem `https://`) -> clique em **`Continuar`**.
4. O Google vai mostrar um registro **`TXT`** de DNS:
   - Copie o código TXT;
   - Entre no painel da **Cloudflare** -> selecione `comercialdonorte.com.br` -> menu **`DNS`** -> **`Registros`** -> **`Adicionar registro`** -> Tipo `TXT`, Nome `@`, Conteúdo = código copiado -> **`Salvar`**;
   - Volte ao Search Console e clique em **`Verificar`**.
5. **Enviar o Sitemap:**
   - No menu esquerdo do Search Console, clique em **`Sitemaps`**;
   - Em *"Adicionar um novo sitemap"*, digite `sitemap.xml` (vai formar `https://comercialdonorte.com.br/sitemap.xml`);
   - Clique em **`Enviar`** e confirme que o status ficou **`Êxito`** (847 URLs descobertas na verificação atual).
6. **Monitorar indexação e desempenho:**
   - **`Indexação` -> `Páginas`**: conferir que páginas públicas (`/`, `/loja`, `/produto/*`, `/categoria/*`) estão indexadas e que `/compras`, `/cotacao`, `/conta`, `/admin` aparecem como excluídas/bloqueadas (correto);
   - **`Experiência` -> `Principais métricas da Web`**: acompanhar LCP, INP e CLS reais dos visitantes (CrUX) após acumular tráfego;
   - **`Inspeção de URL`** (barra de busca no topo): colar `https://comercialdonorte.com.br/` e clicar em **`Testar URL publicado`** para validar rich results (`Organization`, `WebSite`) e solicitar indexação inicial.

### 5.2 Google Business Profile (Perfil da Empresa no Google — 6 Unidades)

1. Acesse **[business.google.com](https://business.google.com)** com o e-mail Google corporativo da Comercial do Norte.
2. Para **cada uma das 6 unidades**:
   - Pesquise pelo nome + bairro da unidade no Google Maps para ver se a ficha já existe;
   - **Se já existir:** clique em **`Reivindicar esta empresa`** -> **`Gerenciar agora`** e siga a verificação (vídeo, telefone ou código);
   - **Se não existir:** em `business.google.com`, clique em **`Adicionar empresa`** -> preencha o **Nome oficial**, categoria principal (**`Loja de embalagens`** ou **`Atacadista de descartáveis`**), endereço exato (idêntico ao site) e telefone/WhatsApp.
3. Em todas as 6 fichas verificadas, preencha igualmente:
   - **Site:** `https://comercialdonorte.com.br` (ou âncora/página específica quando houver);
   - **Horário de funcionamento:** idêntico ao informado no site;
   - **Fotos reais:** fachada, interior organizado, corredores de embalagens/descartáveis e logotipo oficial;
   - **Produtos/Serviços em destaque:** listar principais linhas (Embalagens para Delivery, Descartáveis, Artigos para Festa, Confeitaria) com link para `/loja`;
   - **Avaliações:** responder todas as avaliações de clientes e incentivar clientes satisfeitos das lojas físicas a avaliarem a unidade correta.
