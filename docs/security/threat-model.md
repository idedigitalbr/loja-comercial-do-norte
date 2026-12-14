# Threat model resumido

> Complemento de `docs/memory-ai.md` §5 (segurança). Não define escopo nem arquitetura.

## Ativos

- credenciais e sessões de clientes e administradores;
- dados de contato, endereços e consentimentos;
- preços, estoque, reservas, pedidos e pagamentos;
- uploads de imagens e exports operacionais.

## Controles implementados

- Argon2id para senhas;
- cookies HTTP-only assinados e rotação de sessão;
- RBAC validado na API;
- validação de DTOs e uploads;
- idempotência para checkout, pagamentos, cupons, estoque e jobs;
- locks transacionais no banco para estoque e vagas;
- HMAC no webhook Mercado Pago;
- segredos fora do repositório;
- anonimização transacional de dados pessoais;
- token HMAC-SHA256 expirável (30 dias, comparação `timingSafeEqual`, `QUOTE_ACCESS_SECRET` >= 32 chars ou `COOKIE_SECRET` >= 16 chars) vinculado ao `publicId` para consulta pública de cotações (`GET /api/v1/quotes/:publicId` via `Authorization: Bearer` ou `?token=`, retornando HTTP 401 sem vazar PII quando ausente/inválido/expirado);
- validação algorítmica de CPF/CNPJ (`isValidCpfCnpj` / `@IsValidCpfCnpj`) nos DTOs de cotação e entrada;
- hardening anti-SSRF em `isSafeUrl` / `@IsSafeUrl` bloqueando loopback (`127.0.0.0/8`, `localhost`), link-local/metadata (`169.254.0.0/16`), RFC1918 (`10/8`, `172.16/12`, `192.168/16`), CGNAT (`100.64/10`), `0.0.0.0`, sufixos `.local`/`.internal`/`.localdomain` e IPv6 privado/loopback (`::`, `::1`, `fc00::/7`, `fe80::/10`, `::ffff:` mapeado), mantendo caminhos relativos (`/storage/...`, `/assets/...`) e HTTPS público;
- CSP endurecida em `apps/admin/nginx.conf` (`script-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`) e `apps/storefront/next.config.ts` (`default-src 'self'`, `script-src 'self' 'unsafe-inline'`, `frame-ancestors 'self'`, `object-src 'none'`, `base-uri 'self'`);
- controles de entrada aninhada e sanitização (`ca88aaf`) e sessão HMAC do CRM (`2f58653`/`c69ff6b`) preservados; `pnpm audit --prod` sem vulnerabilidades conhecidas em 2026-12-14.

## Riscos e pendências

- configurar rate limiting e bloqueio progressivo de login;
- validar credenciais e assinatura no ambiente Mercado Pago real;
- testar backup/restauração e permissões do servidor (VPS com Next + Nest + PostgreSQL);
- revisar retenção, suporte ao titular e logs antes do go-live;
- **CSP no Storefront (`'unsafe-inline'`):** `next.config.ts` mantém `script-src 'self' 'unsafe-inline'` para compatibilidade com scripts de hidratação do Next.js App Router e o script inline em `app/layout.tsx`; endurecimento completo exige migração para `nonce` por requisição via middleware;
- **SSRF / DNS rebinding:** `isSafeUrl` valida a URL e IPs literais na entrada; caso o backend passe a realizar requisições HTTP server-side para URLs fornecidas por usuários, deve-se validar o IP resolvido antes da conexão;
- **Exposição de `?token=` em URLs:** links compartilhados pelo cliente com `?token=` podem ficar registrados em histórico do navegador; chamadas de API devem preferir `Authorization: Bearer <token>` e proxies não devem persistir query strings sensíveis em logs;
- **Auditoria contínua:** `pnpm audit --prod` reflete apenas vulnerabilidades conhecidas na data da verificação e não garante ausência de falhas futuras ou zero-day.

## Coordenação e rastreabilidade de agentes

- Ativos adicionais: identidade do operador, reserva por Issue, histórico de sessões/commits/PRs e configuração do Project privado.
- Controle: permissão real de escrita do ator, identificação estável do executor, sessão proprietária e uma ref por Issue; atualizações concorrentes recusadas por fast-forward. `pendingMirror` impede nova execução antes da confirmação do espelho. Recuperação não expira reservas automaticamente e exige motivo/constatação de processo encerrado.
- Comentários não provam propriedade. Inputs são argumentos estruturados do Node; workflow privilegiado nunca executa a cabeça do PR. PROJECT_TOKEN organizacional é separado do GITHUB_TOKEN.
- Limite: usuários com permissão de escrita no Git podem alterar refs fora do protocolo; a trava coordena agentes cooperantes, não substitui autorização do repositório. Não publicar credenciais, custos privados ou conteúdo sensível em ledger/comentários.
- Homologação de credenciais do Actions e conferência visual do Kanban/timeline permanecem descritas no roadmap. CI não concede aceite humano.
