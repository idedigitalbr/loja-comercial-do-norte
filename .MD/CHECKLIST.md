# Padrão de Desenvolvimento de Projetos — IDE Digital

**Projeto:** Novo Site / Loja Virtual — Comercial do Norte  
**Cliente:** Comercial do Norte  
**Repositório:** [loja-comercial-do-norte](https://github.com/idedigitalbr/loja-comercial-do-norte)  
**Status:** Em desenvolvimento — Refinamento e validação  
**Escopo:** Catálogo de produtos e solicitação de cotações online

---

## ETAPA 01 — PRÉ-PROJETO E PLANEJAMENTO

**Objetivo:** Entender as necessidades da empresa, definir o visual e planejar a estrutura do novo site.

### 1.1 — Pesquisa e levantamento

- [x] Levantamento das necessidades da Comercial do Norte
- [x] Definição dos objetivos do novo site
- [x] Pesquisa de referências e concorrentes
- [x] Definição das funcionalidades e entregáveis
- [x] Confirmação final do escopo e das informações com o cliente

### 1.2 — UX/UI e arquitetura

- [x] Definição das páginas e seções principais
- [x] Organização da navegação e dos fluxos do usuário
- [x] Criação dos wireframes e referências de layout
- [x] Definição da identidade visual — azul e vermelho
- [x] Criação e aplicação do padrão visual do site
- [x] Aprovação final dos layouts pelo cliente

### 1.3 — Preparação técnica

- [x] Definição das tecnologias do projeto
- [x] Criação e configuração do repositório GitHub
- [x] Preparação do ambiente de desenvolvimento
- [x] Configuração inicial do banco de dados
- [x] Preparação da estrutura técnica do site e do painel

---

## ETAPA 02 — DESENVOLVIMENTO CORE

**Objetivo:** Construir a página inicial, a estrutura do site, o painel administrativo e as funcionalidades essenciais.

### 2.1 — Páginas públicas

**PG 01 — Home / Página Inicial**

- [x] S1 — Header / Logo, menu principal e busca
- [x] S2 — Localização / Campo de CEP e identificação de região
- [x] S3 — Banner principal / Carrossel de campanhas
- [x] S4 — Categorias em destaque
- [x] S5 — Vitrines de ofertas e produtos promocionais
- [x] S6 — Compre por Marca / Carrossel de marcas parceiras
- [x] S7 — Mais Vendidos / Produtos em destaque
- [x] S8 — Segmentos / Cards para os diferentes tipos de negócio
- [x] S9 — Refinamento da seção de Segmentos conforme layout aprovado
- [x] S10 — Banners e faixas promocionais
- [x] S11 — Para Você / Recomendações de produtos
- [x] S12 — Workshops e Aulas de Confeitaria / Estrutura inicial
- [x] S13 — Finalização da seção de Confeitaria conforme novo layout
- [x] S14 — Eventos / Carrossel de eventos
- [x] S15 — Explica Aí Nort / Conteúdos e dicas
- [ ] S16 — Instagram / Seção de conteúdo da rede social
- [ ] S17 — Avaliações e depoimentos reais dos clientes
- [x] S18 — Localização / Mapa e apresentação das unidades
- [x] S19 — Footer / Contatos, links e redes sociais
- [x] S20 — Nort / Chat flutuante de atendimento

### 2.2 — Página de Login

- [x] Layout e navegação principal do site
- [x] Página de login
- [x] Estrutura de autenticação e permissões
- [x] Integração inicial entre o acesso da vitrine e do painel
- [x] Validação final dos acessos e permissões (conta `idedigitalbr@gmail.com` configurada com papel `ADMIN` e validada em produção com login, sessão, consulta admin e logout)

### 2.3 — Painel administrativo

**PG 01 — Dashboard Principal**

- [x] S1 — Estrutura visual do painel
- [x] S2 — Sidebar / Menu administrativo
- [x] S3 — Navegação entre os módulos
- [x] S4 — Indicadores e resumos iniciais
- [x] S5 — Acesso rápido às ferramentas de gerenciamento

**PG 02 — Configurações Administrativas**

- [x] S1 — Estrutura das configurações
- [x] S2 — Gerenciamento de dados e conteúdos
- [x] S3 — Editor visual da vitrine
- [ ] S4 — Validação, ajustes e testes finais

### 2.4 — Funcionalidades principais

- [x] Estrutura de cadastro de produtos e categorias
- [x] Integração inicial do catálogo com o banco de dados
- [x] Comunicação entre site e painel administrativo
- [x] Estrutura do carrinho de cotação
- [x] Recebimento de cotações no painel comercial

---

## ETAPA 03 — DESENVOLVIMENTO COMPLEMENTAR

**Objetivo:** Desenvolver as demais páginas, os módulos administrativos e as funcionalidades de navegação e atendimento.

### 3.1 — Demais páginas públicas

**PG 03 — Catálogo de Produtos**

- [x] S1 — Listagem de produtos
- [x] S2 — Categorias e subcategorias
- [x] S3 — Busca, filtros e ordenação
- [x] S4 — Navegação e paginação de resultados
- [ ] Validação, ajustes e testes finais

**PG 04 — Página do Produto**

- [x] S1 — Fotos e apresentação do produto
- [x] S2 — Nome, descrição e características
- [x] S3 — Preço de referência e botão Adicionar à Cotação
- [x] S4 — Produtos relacionados e similares
- [ ] Validação, ajustes e testes finais

**PG 05 — Carrinho de Cotação**

- [x] S1 — Produtos selecionados
- [x] S2 — Alteração de quantidades e remoção de itens
- [x] S3 — Resumo dos valores estimados
- [x] S4 — Formulário de solicitação de cotação
- [x] S5 — Envio e confirmação da solicitação
- [ ] Validação, ajustes e testes finais

**PG 06 — Marcas**

- [x] S1 — Página de listagem das marcas
- [x] S2 — Página individual das marcas
- [x] S3 — Organização das submarcas
- [x] S4 — Exibição dos produtos relacionados
- [ ] S5 — Substituição dos produtos demonstrativos por catálogo definitivo
- [ ] Validação, ajustes e testes finais

**PG 07 — Segmentos / Para o Seu Negócio**

- [x] S1 — Página de segmentos de atendimento
- [x] S2 — Página individual por tipo de negócio
- [x] S3 — Produtos relacionados a cada segmento
- [ ] S4 — Validação, ajustes e testes finais

**PG 08 — Blog / Explica Aí Nort**

- [x] S1 — Página de listagem de dicas e conteúdos
- [x] S2 — Página individual com vídeo e título
- [x] S3 — Conteúdo escrito da dica
- [x] S4 — Produtos relacionados
- [x] S5 — Sugestões de outros conteúdos
- [ ] S6 — Validação, ajustes e testes finais

**PG 09 — Eventos e Workshops**

- [x] S1 — Página de listagem de eventos
- [x] S2 — Página individual do evento
- [x] S3 — Listagem de workshops e aulas de confeitaria
- [x] S4 — Página individual de Confeitaria atualizada
- [ ] S5 — Validação, ajustes e testes finais

**PG 10 — Outras Páginas do Catálogo**

- [x] Página de Ofertas
- [x] Página de Mais Vendidos
- [x] Página de Favoritos

### 3.2 — Demais módulos administrativos

**PG 03 — Gestão do Catálogo**

- [x] Listagem e cadastro de produtos
- [x] Cadastro e edição de categorias
- [x] Gerenciamento de marcas
- [x] Configuração de preços e informações de produtos
- [ ] Validação dos dados reais e das regras de publicação

**PG 04 — Gestão de Cotações**

- [x] Listagem das solicitações recebidas
- [x] Visualização de produtos e informações do solicitante
- [x] Atualização do status das cotações
- [ ] Validação do atendimento com a equipe comercial

**PG 05 — Gestão de Conteúdo**

- [x] Gerenciamento de posts e conteúdos do blog
- [x] Gerenciamento de eventos
- [x] Editor visual de banners e seções
- [ ] Validação da edição, prévia e publicação das alterações

**PG 06 — Atendimento e Clientes**

- [x] Estrutura inicial de atendimento e gerenciamento de contatos
- [x] Registro de solicitações pelo Nort
- [ ] Validação da integração com o atendimento comercial

### 3.3 — Funcionalidades complementares

- [x] Busca e filtros avançados do catálogo
- [x] Carrosséis e banners promocionais
- [x] Chat flutuante com o mascote Nort
- [x] Inclusão do Podcast Universo Business no menu
- [x] Inclusão do YouTube e símbolo Universo Business no rodapé
- [x] Identificação da unidade de atendimento pelo CEP/localização
- [ ] Validação, ajustes e testes finais

---

## ETAPA 04 — REFINAMENTO, INTEGRAÇÕES E QA

**Objetivo:** Garantir que todas as páginas estejam bem apresentadas, com informações corretas e funcionalidades testadas.

### 4.1 — Refinamento UI/UX

- [x] Padronização inicial das cores e fontes
- [x] Padronização dos títulos e componentes visuais
- [x] Ajustes iniciais nos cards e imagens dos segmentos
- [x] Atualização da interação do Nort no cabeçalho
- [ ] Refinamento final das páginas e seções conforme os layouts aprovados
- [ ] Revisão dos tamanhos, espaçamentos e alinhamentos
- [ ] Revisão de botões, menus e animações
- [ ] Ajustes finais para computador, tablet e celular
- [ ] Revisão de acessibilidade e facilidade de navegação

### 4.2 — Conteúdo e informações oficiais

- [ ] Confirmar a relação definitiva de produtos e preços
- [ ] Substituir os produtos demonstrativos pelos dados reais
- [ ] Confirmar marcas, submarcas e materiais de divulgação
- [ ] Revisar fotos, descrições e categorias
- [ ] Validar os dados das seis unidades cadastradas
- [ ] Confirmar telefones, WhatsApp e horários de atendimento
- [ ] Substituir depoimentos ilustrativos por avaliações reais ou retirar o bloco
- [ ] Revisar os links das redes sociais, Podcast e YouTube
- [ ] Confirmar conteúdos e vídeos do Explica Aí Nort
- [ ] Validar as informações e condições dos treinamentos de Confeitaria
- [ ] Revisar informações sobre cotação, retirada e entrega
- [ ] Validar textos de privacidade e tratamento dos dados dos clientes

### 4.3 — Integrações e testes

- [x] Desenvolvimento inicial das integrações do catálogo e cotações
- [x] Preparação de testes automatizados
- [x] Configurações iniciais de SEO e otimização do site
- [ ] Testar o envio de cotações até o atendimento comercial
- [ ] Testar o chat Nort e o encaminhamento pelo WhatsApp/CRM
- [ ] Testar a edição e publicação pelo painel administrativo
- [ ] Testar menus, links, filtros, formulários e botões
- [ ] Revisar a navegação no celular e em diferentes navegadores
- [ ] Executar os testes completos na versão final do projeto
- [ ] Corrigir os erros encontrados
- [ ] Revisão geral de segurança e estabilidade
- [ ] QA final / Aprovação interna da equipe

---

## ETAPA 05 — GO-LIVE, ENTREGA E LANÇAMENTO

**Objetivo:** Validar o site com o cliente, publicar a versão final e entregar a plataforma pronta para utilização.

### 5.1 — Homologação

- [ ] Apresentação da versão final ao cliente
- [ ] Validação de páginas, conteúdos e funcionalidades
- [ ] Registro e aplicação dos ajustes solicitados
- [ ] Aprovação final do projeto

### 5.2 — Deploy / Publicação

- [x] Preparação inicial dos ambientes online
- [x] Configuração inicial de acesso seguro por HTTPS
- [x] Confirmação do domínio oficial (`https://comercialdonorte.com.br/` configurado com HTTPS, `APP_ORIGIN`/`ADMIN_ORIGIN` ajustados e validado ao vivo; `lojacomercialdonorte.suporteide.digital` mantido como alternativa)
- [x] Configurações técnicas da Hostinger — hospedagem, banco, armazenamento, backups e monitoramento
  - Publicados em 14/12/2026 no hostname autorizado: vitrine, API e Admin. Banco e mídia migrados e verificados. Testados catálogo, login, permissões e cotação em base isolada. [Evidências técnicas](../docs/roadmap.md)
- [x] Esteira CI/CD automática (GitHub Actions `CI` -> `Deploy VPS Hostinger` com chave SSH dedicada, backup prévio, build seletivo por SHA e rollback automático)
- [ ] Publicação da versão definitiva do site
- [ ] Testes e conferências após a publicação

### 5.3 — Entrega e lançamento

- [ ] Organização dos acessos da equipe
- [ ] Treinamento sobre cadastro e edição de produtos
- [ ] Orientação sobre gerenciamento de conteúdo e cotações
- [ ] Documentação básica de utilização
- [ ] Lançamento oficial do site
- [ ] Acompanhamento inicial após o lançamento
- [ ] Correção de eventuais problemas encontrados
- [ ] Entrega formal ao cliente
- [ ] Encerramento do projeto

---

## FASE FUTURA — E-COMMERCE COMPLETO

**Fora do escopo da entrega inicial.**

- [ ] Integração automática com o sistema ERP
- [ ] Compra e pagamento diretamente pelo site
- [ ] Cálculo automático de frete
- [ ] Ampliação da conta do cliente e do histórico de compras

Essas funcionalidades devem ser planejadas em uma segunda fase e não interferem na conclusão do catálogo com cotação.

---

## Regras de acompanhamento — IDE Digital

- **Etapas:** cinco fases padronizadas de desenvolvimento.
- **PG:** identificação das páginas públicas ou administrativas.
- **S:** identificação das seções de cada página.
- **Concluído:** funcionalidade implementada e identificada no projeto.
- **Pendente:** atividade que depende de desenvolvimento, revisão, validação ou aprovação.
- **Aceite final:** uma página somente é considerada entregue quando estiver funcional e aprovada.
- **Controle técnico:** tarefas muito detalhadas continuam nas Issues do GitHub.
- **Escopo adicional:** novas funcionalidades são avaliadas separadamente, para não comprometer o acompanhamento do projeto.
