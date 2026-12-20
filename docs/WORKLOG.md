# WORKLOG — Registro de pedidos, decisões e mudanças

> Diário oficial do projeto. **Toda tarefa** executada por um agente (orquestrador ou
> especialista) deve gerar uma entrada aqui. Este arquivo é a memória de longo prazo:
> permite que uma nova sessão entenda o que foi pedido, o que foi decidido e por quê,
> sem depender do histórico do chat.

## 2026-12-20 — CRM de Clientes integrado à main

- **Status:** Concluído. `feat/clientes-crm` integrada à `main` e publicada; branch mesclada removida.
- **Pedido:** Subir o CRM de Clientes para a `main` após a aprovação do usuário.
- **Contexto:** A Fase 1 e a simplificação da lista já tinham sido validadas na branch; o usuário aprovou o resultado e vai direcionar o foco para vendas/feedback.
- **Decisão:** Fazer merge fast-forward e push na `main`; apagar a branch local/remota já mesclada.
- **Mudanças:** `main` de `acde6f9` para `64172a9`; branch `feat/clientes-crm` removida local e remotamente.
- **Validação:** `main` e `origin/main` em `64172a9`; suíte backend 19 arquivos/126 testes, E2E 3 cenários e build já aprovados na branch. `git branch -a` mostra apenas `main`.
- **Pendências:** Próximas fases do CRM (permissão do profissional, modelos persistidos/opt-in, campanhas em massa e automações) seguem no backlog.

## 2026-12-20 — Simplificação da lista de Clientes

- **Status:** Concluído na branch `feat/clientes-crm`; `main` intacta. Sem mudança de backend.
- **Pedido:** Depois de testar a Fase 1, deixar a tela de Clientes menos carregada: mostrar menos informação por cliente, revelar tudo ao clicar e simplificar os filtros.
- **Contexto:** A primeira versão mostrava quatro blocos de histórico por cliente e seis filtros, o que deixava a lista densa. O usuário pediu uma entrada mais leve mantendo os filtros e o WhatsApp.
- **Decisão:** Cada cartão exibe avatar, nome, telefone, uma linha de resumo e o botão WhatsApp; clicar no cliente abre `CustomerDetailsDialog` com os quatro blocos completos. Filtros reduzidos a Todos, Retorno 30+, Com agendamento e Sem visita. O diálogo de WhatsApp com modelos permanece. A API e os dados não mudaram.
- **Mudanças:** `CustomersPage.tsx`; novos `CustomerDetailsDialog.tsx`, `CustomerHistory.tsx` e `utils/customerCrm.ts`; docs `IDEIA_CLIENTES_CRM.md`, `ROADMAP.md`, `TESTING.md`; prints `docs/screenshots/clientes-crm.png`, `...-detalhes.png`, `...-mobile-detalhes.png`; esta entrada.
- **Validação:** `typecheck` e `lint` (0 erros; 2 avisos preexistentes), `build` (613,22 kB / 176,25 kB gzip) e E2E com 3 cenários. No Chrome/Playwright: 4 filtros, lista sem os blocos de detalhe, clique abrindo os detalhes, “Chamar no WhatsApp” abrindo o diálogo de mensagens, Esc fechando, mobile sem overflow e zero erros de console.
- **Pendências:** Usuário testar a branch atualizada; depois merge na `main`. As fases 2+ do CRM (permissão do profissional, modelos persistidos/opt-in, campanhas e automações) seguem no backlog.

## 2026-12-20 — Fase 1 do mini-CRM de Clientes

- **Status:** Concluído na branch `feat/clientes-crm`; `main` intacta. Sem migration.
- **Pedido:** Iniciar o plano da ideia `IDEIA_CLIENTES_CRM.md`.
- **Contexto:** A listagem de clientes deduplicava por telefone, mas não mostrava histórico nem ação de contato. `appointments` já guarda status, serviço, profissional, início e `completed_at`, então a última visita, visitas e próximo agendamento podem ser derivados sem nova coluna.
- **Decisão:** Enriquecer `GET /api/v1/admin/customers` no backend, agregando por telefone: última visita = início do `CONCLUIDO` mais recente; `visitCount` = total de `CONCLUIDO`; próximo agendamento = `PENDENTE`/`CONFIRMADO` mais próximo a partir de agora. No frontend, manter a busca existente, adicionar filtros de retorno 30/60/90, com agendamento e sem visita, e um diálogo de WhatsApp com modelos fixos (retorno, lembrete, convite, pós-atendimento), texto editável e link `wa.me`. Permissões atuais mantidas (ADMIN e PROFESSIONAL leem todos); sem modelos persistidos, opt-in ou campanha em massa nesta fase.
- **Mudanças:** `ListCustomersController.ts` e `listCustomers.spec.ts`; `frontend/src/types/index.ts`, `utils/format.ts` (`formatPhoneDisplay`), `components/admin/CustomerWhatsAppDialog.tsx` e `pages/admin/CustomersPage.tsx`; docs `API_SPECIFICATION.md`, `ROADMAP.md`, `IDEIA_CLIENTES_CRM.md`, `TESTING.md`; prints `docs/screenshots/clientes-crm.png`, `...-whatsapp.png` e `...-mobile.png`; esta entrada.
- **Validação:** Backend com 19 arquivos/126 testes; E2E com 3 cenários; `typecheck`, `lint` (0 erros; 2 avisos preexistentes) e `build` (610,23 kB / 175,71 kB gzip). No Chrome/Playwright: 6 filtros, contagem, blocos de histórico, diálogo com modelos, mensagem editável, link `https://wa.me/5511976543210?text=...`, fechamento por Esc, cliente sem visita apenas com Convite, mobile sem overflow e zero erros de console.
- **Pendências:** Usuário testar a branch; depois decidir permissão do PROFESSIONAL (todos os clientes ou só os atendidos), modelos persistidos/opt-in, campanhas em massa via API oficial e automações.

## 2026-12-20 — Motion integrada à main e branches antigas removidas

- **Status:** Concluído. `feat/motion-ui` integrada à `main` e publicada; branches obsoletas removidas.
- **Pedido:** Levar a branch de animações/logos para a `main` e excluir branches sem utilidade.
- **Contexto:** A branch já tinha sido testada pelo usuário. As features antigas de agenda e relatórios já estavam na `main`; `test/e2e-booking-flow` só continha uma nota antiga de WORKLOG, não mesclada.
- **Decisão:** Fazer merge fast-forward de `feat/motion-ui` na `main` e push; apagar branches locais/remotas já mescladas e a branch de teste antiga.
- **Mudanças:** `main` de `4be196c` para `acde6f9`; removidas local e remotamente `feat/agenda-por-profissional`, `feat/relatorios`, `feat/motion-ui` e `test/e2e-booking-flow`.
- **Validação:** `main` e `origin/main` em `acde6f9`; `git branch -a` mostrou apenas `main`; push confirmado.
- **Pendências:** Nenhuma.

## 2026-12-20 — Refinamentos finais do movimento: console e Ajuda

- **Status:** Concluído na branch `feat/motion-ui`; `main` intacta.
- **Pedido:** Seguir com o restante do plano de movimento.
- **Contexto:** O plano já tinha fundação, fluxo público, dashboard, relatórios, agendamentos, Equipe, Serviços, Clientes e Configurações. Faltavam refinamentos específicos do console e da Ajuda.
- **Decisão:** Usar `AnimatedNumber` nos contadores do resumo do console, animar os itens de auditoria em sequência, fazer o conteúdo dos `details` da Ajuda entrar ao abrir e adicionar entrada discreta aos botões flutuantes. Sem dependência nova e com `prefers-reduced-motion` preservado.
- **Mudanças:** `frontend/src/pages/platform/PlatformDashboardPage.tsx`, `frontend/src/components/admin/HelpWidget.tsx`, `frontend/src/components/public/PublicHelpWidget.tsx`, `frontend/src/index.css`; `docs/DESIGN_GUIDELINES.md`, `docs/PLANO_ANIMACOES.md`; esta entrada.
- **Validação:** `typecheck`, `lint` (0 erros; 2 avisos preexistentes), `build` (601,30 kB / 173,42 kB gzip) e E2E com 3 cenários aprovados. Sem mudança de backend.
- **Pendências:** Usuário testar a branch atualizada e, se aprovado, fazer o merge na `main`. A animação por linha da tabela desktop do console e a adoção opcional de `motion` ficam como refinamentos futuros.

## 2026-12-20 — Ideia registrada: página de Clientes como mini-CRM

- **Status:** Concluído (registro de ideia; nada implementado).
- **Pedido:** Registrar para depois uma melhoria na página de Clientes, permitindo ao profissional trabalhar com a lista: botão de WhatsApp com mensagem pronta, informação da última visita e possibilidade de “transmissões”.
- **Contexto:** Hoje `/admin/clientes` só lista e busca clientes. `customers` tem nome, telefone e `created_at`; `appointments` guarda o histórico, então última visita/serviço/profissional podem ser derivados. O WhatsApp atual é manual via `wa.me`; não há envio automático nem API oficial. O cliente é da loja e não há vínculo automático com o profissional.
- **Decisão:** Registrar como ideia separada em `IDEIA_CLIENTES_CRM.md`. Primeira versão sem migration: lista enriquecida com última visita, último serviço/profissional, total de visitas, próximo agendamento e botão individual de WhatsApp com modelos de mensagem. “Transmissão” em massa fica para fase futura, apenas com API oficial, consentimento/opt-in e opt-out. Deixar claras as decisões sobre permissão do PROFESSIONAL (todos os clientes ou só os que atendeu) e remetente da mensagem.
- **Mudanças:** `docs/IDEIA_CLIENTES_CRM.md`; seção 16 no final de `docs/PLANO_ANIMACOES.md`; item no backlog de `docs/ROADMAP.md`; esta entrada.
- **Validação:** Revisão do schema de `customers`/`appointments`, rotas e fluxo atual de WhatsApp; nenhum código ou teste executado porque é apenas registro.
- **Pendências:** Decidir permissões do PROFESSIONAL, remetente da mensagem, se “transmissão” é individual ou campanha, regra de opt-in e filtros/modelos prioritários.

## 2026-12-20 — Logos pré-definidos, Fase 3 de animações e favicon da main integrado

- **Status:** Concluído na branch `feat/motion-ui`; a branch ainda não foi mesclada na `main`. A `main` (commit `4be196c`, favicon neutro/dinâmico) foi integrada à branch e substituiu o favicon de tesoura que existia aqui.
- **Pedido:** Seguir com as animações restantes e oferecer logos pré-definidos em Configurações, mantendo o campo de URL; o favicon deveria continuar sendo o entregue na outra conversa e não usar os presets.
- **Contexto:** O campo `logoUrl` só aceitava uma URL externa, o que dificulta para parte dos profissionais. A `main` já tinha favicon neutro (brilho) e favicon dinâmico por estabelecimento, feito em outra conversa; a branch estava baseada antes desse commit e tinha um favicon próprio de tesoura, descartado no merge. A integração precisou garantir que o favicon dinâmico ignorasse os identificadores de preset.
- **Decisão:** Reutilizar `logoUrl` sem migration: o backend aceita URL http(s), data URL de imagem ou `studiofy:logo:<id>`; o frontend desenha os presets com a cor principal e contraste via `TenantLogo`. Configurações ganhou prévia, grade de 8 logos, campo de URL e "Usar marca padrão". O favicon ignora presets e usa o logo customizado quando existe ou o monograma pelo nome. A Fase 3 de movimento foi aplicada em Equipe, Serviços, Clientes, Configurações e console. A entrada antiga de estudo do favicon foi removida no merge, mantendo a entrada final da entrega.
- **Mudanças:** `backend/src/shared/utils/logo.ts` e `logo.spec.ts`; controllers de perfil e platform; `frontend/src/utils/logoPresets.ts`, `TenantLogo`, `PublicHeader`, `SettingsTabbedPage`, `TeamManagementPage`, `ServicesManagementPage`, `CustomersPage`, `PlatformDashboardPage`; `frontend/src/utils/favicon.ts`; merge da `main` (`4be196c`); docs API, DESIGN_GUIDELINES, PLANO_ANIMACOES, TESTING e visão do produto; prints `docs/screenshots/configuracoes-logos.png` e `...-mobile.png`; esta entrada.
- **Validação:** Backend com 19 arquivos/125 testes; E2E com 3 cenários; typecheck, lint (0 erros; 2 avisos preexistentes) e build aprovados (601,15 kB / 173,40 kB gzip, sem dependência nova). No Chrome/Playwright: 8 presets, seleção, salvar, persistência após recarregar, "Usar marca padrão", logo preset no público, favicon como monograma "SF" e não como `studiofy:logo:*`, telas de Equipe/Serviços/Clientes com animação, Configurações em 390px sem overflow e zero erros de console.
- **Pendências:** Usuário testar a branch atualizada; depois fazer o merge na `main`. Microinterações dentro de linhas/tabelas e refinamentos do console/Ajuda seguem opcionais.

## 2026-12-20 — Favicon neutro (brilho) e favicon dinâmico por estabelecimento

- **Status:** Concluído. Implementação validada e enviada diretamente para `origin/main` a pedido explícito do usuário. Nenhuma alteração de animação da branch `feat/motion-ui` foi incluída.
- **Pedido:** Resolver a ausência de favicon considerando que a identidade pode variar conforme o ramo da estética (cabelo, unhas, sobrancelhas, estética etc.). Depois de comparar os conceitos, o usuário escolheu o brilho de 4 pontas (opção B) e pediu para publicar na `main`.
- **Contexto:** O app não tinha `<link rel="icon">` nem assets em `frontend/public/`. O `BrandMark` atual usa tesoura, símbolo associado a barbearia/cabelo, enquanto os tenants já expõem `name`, `logoUrl` e `primaryColor` na API pública. A branch `feat/motion-ui` tem alterações de animação em andamento, então o trabalho foi isolado em um worktree criado a partir da `main` para não misturar escopos.
- **Decisão:** Usar um brilho branco de 4 pontas sobre o verde da plataforma (`#15803d`) como fallback neutro do StudioFy, sem tesoura. Nas páginas públicas `/{slug}`, aplicar um favicon dinâmico: o logo do estabelecimento quando existir e, sem logo ou em caso de falha no carregamento, um monograma SVG com até duas iniciais sobre a cor primária, escolhendo texto branco ou escuro pelo contraste. A troca é feita no `<link rel="icon">` e o favicon padrão é restaurado ao sair da página pública. Não foi necessária migration nem mudança no backend.
- **Mudanças:** `frontend/public/favicon.svg`, `frontend/public/favicon.ico`, `frontend/public/apple-touch-icon.png`, `frontend/index.html`, `frontend/src/utils/favicon.ts`, `frontend/src/layouts/PublicScope.tsx`, `docs/prototipos/favicon-conceitos.png` e esta entrada.
- **Validação:** `npm run typecheck --prefix frontend`, `npm run lint --prefix frontend` (0 erros; 2 avisos preexistentes de Fast Refresh), `npm run build --prefix frontend` e Prettier nos arquivos alterados. Smoke test em navegador real (Playwright + Chrome, API mockada) cobrindo favicon padrão, monograma escuro (`Studio Bella` → `SB`), monograma claro (`Doce Estética` → `DE` com texto escuro), logo sobrescrevendo o monograma, restauração do padrão ao sair da página pública e HTTP 200 em `/favicon.svg`, `/favicon.ico` e `/apple-touch-icon.png`. Nenhum arquivo de backend foi alterado, então a suíte de backend não foi executada.
- **Pendências:** Avaliar o alinhamento do `BrandMark` (ainda com tesoura) ao símbolo neutro; o favicon dinâmico cobre as páginas públicas, enquanto login, admin e superadmin mantêm o fallback do StudioFy. Acompanhar o CI/deploy da `main` e confirmar visualmente o novo ícone na aba do navegador em produção.

## 2026-12-20 — Sistema de movimento aplicado na branch feat/motion-ui

- **Status:** Concluído no código; branch `feat/motion-ui` publicada para teste. `main` intacta.
- **Pedido:** Montar no app as animações aprovadas no plano/protótipo, em uma branch separada, para o usuário testar antes de subir para a `main`.
- **Contexto:** O protótipo e o plano foram aprovados. A implementação escolheu CSS-first, sem dependência nova, com tokens globais, componentes reutilizáveis e `prefers-reduced-motion` também nos efeitos em JS.
- **Decisão:** Aplicar a Fase 0 e as prioridades P0/P1: fluxo público, dashboard, relatórios e agendamentos. Manter as telas secundárias (Equipe, Serviços, Clientes, Configurações, Ajuda e console) para a Fase 3, sem quebrar o fade de página e os modais já existentes.
- **Mudanças:** `frontend/src/index.css` (tokens, keyframes, utilitários e reduced-motion com delays); novos `useReducedMotion`, `AnimatedNumber`, `Reveal`, `AmbientBackground` e `ConfettiBurst`; landing, seleção de serviço/profissional/horário/dados, confirmação, `BookingSteps`, `DatePickerHorizontal` e `SlotGrid`; login; dashboard; relatórios; agendamentos e calendário; `DESIGN_GUIDELINES.md` e `PLANO_ANIMACOES.md`.
- **Validação:** `typecheck`, `lint` (0 erros; 2 avisos preexistentes), `build` (592,35 kB / 170,63 kB gzip; aumento de ~1,7 kB gzip, sem dependência nova), suíte backend com 18 arquivos/122 testes e E2E com 3 cenários. No Chrome/Playwright: fluxo público completo, confete/check, dashboard com contadores, relatórios com reveal e barras, agendamentos em sequência, troca de cor e `prefers-reduced-motion`; zero erros de console e sem overflow horizontal em 390×844 nas telas validadas.
- **Pendências:** Usuário testar a branch e dar feedback sobre intensidade, confete, ambiente e ritmo; depois decidir a Fase 3 (demais telas) e o merge na `main`.

## 2026-12-20 — Plano de animações e protótipo interativo

- **Status:** Em andamento. Plano e protótipo criados; nenhum código do app foi alterado, e nada foi commitado/push nesta etapa.
- **Pedido:** Pensar em uma atualização de front-end mais animada para impressionar profissionais e clientes, criando um plano completo e um HTML de demonstração antes de editar o app.
- **Contexto:** O app já tem movimento discreto (fade de página, modais, gaveta, press, reduced-motion). Para o salto de percepção, o plano propõe níveis de movimento, tokens, componentes reutilizáveis e fases; o protótipo valida a linguagem sem dependências.
- **Decisão:** Recomendar CSS-first (keyframes/transições/stagger) e avaliar `motion` (Framer Motion) apenas para orquestração (etapas, modais, transições de rota). Prioridade P0: fluxo público e dashboard; P1: relatórios e agendamentos; P2/P3: listas, configurações, ajuda e console. Manter `prefers-reduced-motion`, performance e white-label como restrições obrigatórias.
- **Mudanças:** `docs/PLANO_ANIMACOES.md`; `docs/prototipos/animacoes-studiofy.html`; prints `docs/prototipos/animacoes-studiofy-desktop.png`, `...-mobile.png` e `...-confirmacao.png`; link no `docs/readme.md`; esta entrada.
- **Validação:** Protótipo testado no Chrome/Playwright: fluxo de 5 etapas até a confirmação, copiar convite, modal com Esc, troca de cor do tenant, toggle de redução de movimento, `prefers-reduced-motion` automático, zero erros de console e sem overflow horizontal em 390×844. Sem testes do app porque nenhum código de aplicação foi alterado.
- **Pendências:** Aprovar intensidade, confete/celebração, uso de ambiente animado, adoção de `motion` e tela prioritária; depois iniciar a Fase 0 (tokens + componentes reutilizáveis).

## 2026-12-19 — Migration 0006 aplicada e relatórios por profissional integrados à main

- **Status:** Concluído. Migration `0006_report_snapshots` aplicada no Neon via `db:apply:checked`; branch `feat/relatorios` integrada à `main` e publicada para o deploy automático.
- **Pedido:** Revisar a `feat/relatorios`, aplicar a migration com segurança e colocar a funcionalidade na `main` para os usuários.
- **Contexto:** A branch foi rebased sobre a `main` atual e a migration antiga `0005` foi regenerada como `0006`. Na primeira tentativa de aplicação no Neon, o backfill de `service_price`/`service_duration_minutes` disparou o trigger `trg_appointment_conflict` em dados históricos sobrepostos e abortou a transação; o journal permaneceu em `0005`. A migration foi ajustada para desativar o trigger apenas durante o backfill e reativá-lo na mesma transação.
- **Decisão:** Validar a correção em banco novo (sem trigger) e em banco existente com sobreposição histórica, ambos aprovados; depois aplicar novamente no Neon e fazer o merge fast-forward na `main`. Antes do deploy, a migration já estava aplicada.
- **Mudanças:** `backend/drizzle/0006_report_snapshots.sql` (trigger condicional no backfill), `GetReportOverviewUseCase`, `reports.spec.ts`, `ReportsPage.tsx`, `HelpWidget.tsx` e documentação (`RELATORIOS.md`, `docs/screenshots/`, API, ROADMAP, PLANO, TESTING, guia de migration, readme).
- **Validação:** Neon com journal até `0006`, sem pendências, `appointments` com as três colunas e 10/10 agendamentos com preço/duração preenchidos. Teste da migration em PostgreSQL 16: banco novo e banco existente com dados sobrepostos, com trigger reativado. Backend: 18 arquivos/122 testes; E2E: 3 cenários; typecheck, lint (0 erros; 2 avisos preexistentes), build, `drizzle-kit check` e `git diff --check`.
- **Pendências:** Acompanhar o deploy da Vercel e fazer um smoke test autenticado da tela `/admin/relatorios` em produção. Comissão, exportação, status `FALTOU` e campo separado "atende clientes" continuam no backlog.

## 2026-12-19 — Revisão da feat/relatorios, rebase e preparação da migration 0006

- **Status:** Em andamento. Branch rebased sobre a `main` atual, migration `0006` gerada e validada em banco local, melhorias e prints documentados. Nada foi aplicado no Neon, e nada foi commitado/push nesta etapa.
- **Pedido:** Revisar a `feat/relatorios` (feita antes da agenda por profissional), opinar sobre melhorias, salvar prints como documentação e preparar a aplicação.
- **Contexto:** A branch estava baseada em uma `main` antiga, com outra migration `0005`, que colidia com `0005_users_phone`. Foi rebaseada sobre a `main` atual; a migration antiga foi removida e regenerada como `0006_report_snapshots`, já incluindo `users.phone` no snapshot.
- **Decisão:** Rebase em vez de merge para manter histórico linear e gerar snapshot compatível. Além do relatório original, incluir ADMINs ativos no filtro e nas linhas (a agenda agora permite ADMIN atender), usar a série `daily` já retornada pela API em um gráfico "Evolução por dia" e documentar a tela com prints. Ficaram fora do escopo: comissão, exportação, status `FALTOU` e campo separado "atende clientes".
- **Mudanças:** `backend/drizzle/0006_report_snapshots.sql` e snapshot/journal; `GetReportOverviewUseCase`, `reports.spec.ts`, `ReportsPage.tsx`, `HelpWidget.tsx`; `docs/RELATORIOS.md`, `docs/screenshots/` (4 prints), `docs/API_SPECIFICATION.md`, `docs/ROADMAP.md`, `docs/PLANO_REFINAMENTO.md`, `docs/TESTING.md`, `docs/readme.md`; esta entrada.
- **Validação:** PostgreSQL 16 descartável com migrations `0000` a `0006`; suíte backend com 18 arquivos/122 testes; E2E com 3 cenários; typecheck, lint (0 erros; 2 avisos preexistentes), build, `drizzle-kit check` e `git diff --check`. Prints em desktop 1440×1000 e mobile 390×844, sem overflow horizontal; filtro por `ADMIN` validado no navegador.
- **Pendências:** (1) revisar/aprovar as melhorias e os prints; (2) commitar a branch e aplicar a migration `0006` no Neon com `db:apply:checked`; (3) fazer o merge na `main` e push para o deploy; (4) revalidar o fluxo após o deploy.

## 2026-12-19 — Migration 0005 aplicada no Neon e agenda por profissional integrada à main

- **Status:** Concluído. Migration `0005_users_phone` aplicada no Neon via `db:apply:checked`; branch `feat/agenda-por-profissional` integrada à `main` e publicada para o deploy automático da Vercel.
- **Pedido:** Inspecionar o Neon, aplicar a migration pendente com segurança, documentar o estado do banco para evitar verificações repetidas e levar a branch para a `main`.
- **Contexto:** O banco real foi recriado antes desta etapa com o schema atualizado. A inspeção somente leitura confirmou `0003`/`0004` no journal, a única pendência `0005_users_phone`, as colunas de lifecycle/janela e o trigger `check_appointment_conflict` já na versão por profissional. `users.phone` ainda não existia.
- **Decisão:** Usar o helper `db:apply:checked` com `MIGRATION_DATABASE_URL`, confirmando host/banco e a frase de aplicação; o helper aplicou somente a migration pendente e reaplicou RLS/constraints. Não foi necessário recriar role nem aplicar migrations antigas. Após a verificação pós-aplicação, fazer o merge fast-forward da branch na `main`.
- **Mudanças:** Estado documentado em `docs/MIGRATION_GUIDE_SUPERADMIN.md` (status do banco, consulta do timestamp da `0005`, verificação de `users.phone`/nulos) e em `docs/TESTING.md` (contagem 17/116); esta entrada e a entrada anterior de validação local em `docs/WORKLOG.md`.
- **Validação:** Aplicação no Neon concluiu com código 0; o journal passou a ter 5 entradas (`0000`, `0002`, `0003`, `0004`, `0005`), sem tags pendentes, `users.phone` presente, trigger por profissional ativo e 5/5 usuários com telefone (0 nulos). Localmente, a branch passou em 17 arquivos/116 testes, 3 cenários E2E, typecheck, lint, build e `drizzle-kit check`. O banco descartável e o script temporário de inspeção foram removidos.
- **Pendências:** A branch `feat/relatorios` ainda usa o número `0005` (`0005_lying_maddog`); ao integrá-la, renumerar para `0006` e atualizar journal/snapshot. O E2E local usou o Chrome do sistema por configuração temporária, não versionada.

## 2026-12-19 — Validação local da migration da agenda por profissional

- **Status:** Em andamento; validação local concluída. Migration/trigger de produção e integração à `main` aguardam decisão; nada foi aplicado no Neon e nenhum commit foi feito nesta etapa.
- **Pedido:** Revisar a branch `feat/agenda-por-profissional`, testar a migration e o trigger e, se tudo estiver correto, preparar a entrada na `main`.
- **Contexto:** A branch está 4 commits à frente da `main` e contém a migration `0005_users_phone.sql`, o backfill do telefone a partir da loja, o contato público pelo profissional e a alteração do trigger de conflito em `database/constraints.sql`. O `.env` local aponta para o Neon de produção; para não alterar dados reais, a validação foi feita em PostgreSQL 16 descartável.
- **Decisão:** Validar primeiro em banco local isolado (`studiofy_e2e`, role restrita `studiofy_app`, sem `SUPERUSER`/`BYPASSRLS`), incluindo o backfill sobre um schema no estado anterior à `0005`. A aplicação no Neon e o merge na `main` só devem ocorrer após confirmação explícita do usuário.
- **Mudanças:** Apenas esta entrada no `docs/WORKLOG.md`; nenhum código da branch foi alterado nesta etapa. O artefato gerado `frontend/tsconfig.app.tsbuildinfo` foi revertido.
- **Validação:** Em PostgreSQL 16 descartável, `db:rls` aplicou as migrations `0000` a `0005`, RLS/constraints e o trigger `trg_appointment_conflict`; a suíte completa passou com 17 arquivos e 116 testes. O backfill da `0005` normalizou corretamente telefones com prefixo `55`, máscara e `+55` (ex.: `5511999998888` → `11999998888`). `db:apply:checked -- --check-only` aprovou o preflight no banco local; `npm run typecheck`, `npm run lint` (0 erros; 2 avisos preexistentes de Fast Refresh), `npm run build` e `npx drizzle-kit check` passaram. O E2E Playwright passou nos 3 cenários usando o Chrome do sistema por uma configuração temporária não versionada (removida em seguida); os navegadores do Playwright não estavam em cache.
- **Pendências:** (1) decidir quando e como aplicar as migrations pendentes no Neon usando `db:apply:checked` (o helper aplica todas as migrations pendentes do journal, não só a `0005`, e exige terminal interativo); (2) confirmar o estado real do journal/permissões no Neon antes de aplicar; (3) autorizar o merge da branch na `main`; (4) quando a branch `feat/relatorios` for integrada, renumerar a migration `0005_lying_maddog` para `0006` e atualizar journal/snapshot, pois as duas branches usam o mesmo número `0005`.

## 2026-12-16 — Branch publicada e migration preparada para usar o .env existente

- **Status:** Alterações commitadas e enviadas para `origin/feat/agenda-por-profissional`; `main` intacta. Migration e trigger ainda não aplicados no banco real.
- **Pedido:** Subir a implementação para a branch e facilitar a aplicação da migration usando as credenciais que o usuário já tem no `.env`, sem exigir outra chave no Neon.
- **Contexto:** O helper `db:apply:checked` já carrega `backend/.env` e, como fallback, o `.env` da raiz. Se `MIGRATION_DATABASE_URL` não existir, ele usa `DATABASE_URL`, avisa, executa o preflight de permissões e pede as confirmações antes de alterar o banco. O helper foi ajustado apenas na mensagem para tornar esse caminho explícito; a validação de ownership continua obrigatória.
- **Decisão:** Publicar a branch sem abrir PR nem tocar na `main`. Para a migration, usar `npm run db:apply:checked -- --dry-run` e depois `npm run db:apply:checked`; não é necessário criar outra chave se a role do `.env` tiver permissões de proprietária. O helper aplicará a migration pendente `0005_users_phone` e reaplicará RLS/constraints (incluindo o trigger de conflito).
- **Mudanças:** Mensagem de fallback em `backend/src/db/applyMigrations.ts`; orientação no `docs/MIGRATION_GUIDE_SUPERADMIN.md`; esta entrada. Código funcional foi commitado em `d54514e`.
- **Validação:** `npm run typecheck`, `lint` e `build` aprovados antes do commit; branch remota confirmada em `d54514e` e `main` inalterada em `b157c62`. Nenhuma migration foi executada em produção; o PGlite local já contém a migration e o trigger para os testes.
- **Pendências:** Rodar o helper no ambiente com o `.env` (preferencialmente `--dry-run` primeiro), conferir a coluna `users.phone` e o trigger, e depois fazer o smoke test do fluxo público no deploy. A branch de relatórios tem outra migration `0005`; será preciso renumerar uma delas antes de juntar as branches. A quantidade de cortes por profissional segue na branch de relatórios, fora desta entrega.

## 2026-12-16 — Telefone obrigatório e contato público pelo profissional selecionado

- **Status:** Concluído no código, na branch local `feat/agenda-por-profissional`; ainda sem commit/push e sem aplicar a migration/trigger no banco real.
- **Pedido:** Com o cliente escolhendo o profissional, garantir contato pelo WhatsApp do profissional selecionado. O telefone deve ser obrigatório para todo profissional; quando não houver seleção, usar o principal da loja (primeiro cadastrado). Manter o bloqueio por `PENDENTE`, o fluxo de horários atual e o acesso do ADMIN sem restrições novas.
- **Contexto:** A Equipe só pedia nome, e-mail, senha e papel; não havia telefone em `users`. A confirmação do agendamento ainda apontava para o telefone da loja e não havia ajuda pública. O usuário decidiu que o contato deve seguir o profissional selecionado, com fallback para o principal; a interpretação adotada foi "público depois que o profissional é selecionado" (antes de enviar o agendamento). Se a regra pretendida for somente depois de o agendamento ser criado, o ponto de exposição precisa ser ajustado.
- **Decisão:** Adicionar `users.phone` via migration `0005_users_phone.sql`; a migration preenche usuários existentes com o telefone da loja normalizado. O provisionamento cria o primeiro ADMIN com o telefone da loja; o cadastro de membro exige telefone e a edição pela Equipe também. O contato público é resolvido por `GET /public/tenants/:slug/contact`: usa o telefone do profissional ativo selecionado; sem seleção, usa o primeiro `ADMIN` ativo por ordem de cadastro (principal), com fallback para o telefone da loja. O botão de ajuda pública (FAQ + WhatsApp) e o botão da confirmação usam esse contato. Não foram alterados: bloqueio por pedido `PENDENTE`, conflito por profissional, permissões do ADMIN no painel.
- **Mudanças:** Backend: `schema.ts`; migration `0005_users_phone.sql`; `phone.ts`; provisionamento; controllers de Equipe (telefone obrigatório/listagem/retorno); `GetPublicTenantController.getContact` e rota pública. Frontend: tipos de equipe; `TeamManagementPage` com `PhoneInput`; `usePublicContact`; `PublicHelpWidget` montado no `PublicScope`; `SuccessConfirmationPage` usando o contato resolvido. Testes: `team.spec.ts`, `publicBookingByProfessional.spec.ts`, E2E de criação de profissional com telefone. Documentação: API, modelo de dados, visão do produto, testing, migration guide, roadmap, notas de ideia e este worklog.
- **Validação:** Migration aplicada somente em PGlite local (porta 55434) com o trigger atualizado. `team.spec.ts` 12/12; `publicBookingByProfessional.spec.ts` 7/7; `loginAndProvision.spec.ts` 5/5; `phase4Step3.spec.ts` 10/11, com a falha restante no cenário concorrente que o PGlite não suporta. Typecheck, lint e typecheck do E2E passaram. No Playwright/Chromium a 390×844 com API simulada: ajuda pública usou o contato principal antes da escolha e Ana Souza depois; os links de WhatsApp apontaram para os telefones corretos, a confirmação usou o telefone da Ana e não houve erro de página nem rolagem horizontal.
- **Pendências:** Revisar e autorizar commit/push; aplicar em produção a migration `0005_users_phone` e o trigger de conflito via `db:apply:checked` (o banco real não foi tocado). Atenção: a branch de relatórios já tem outra migration `0005`, então uma delas precisa ser renumerada quando as duas forem integradas; a migration de relatórios segue não aplicada. Confirmar se o telefone deve ser público já após a seleção (atual) ou somente depois do agendamento criado. Envio automático de WhatsApp, horário de trabalho individual, campo separado de "atende clientes", ajuda/FAQ em mais páginas e a quantidade de cortes por profissional (branch de relatórios) continuam fora desta entrega.

## 2026-12-16 — Revisão de escopo: telefone, agenda por profissional e bloqueio de PENDENTE

- **Status:** Em andamento; somente análise. Nenhum código novo, nenhum commit/push e nenhuma mudança no banco real.
- **Pedido:** Trabalhar com calma antes de mandar a escolha de profissional para a main; entender se há mudança de banco; incluir o telefone do profissional; garantir que o ADMIN veja a quantidade de cortes por profissional e que o horário seja verificado em toda a agenda da loja.
- **Contexto:** A Equipe hoje cadastra nome, e-mail, senha e papel; não existe campo de telefone em `users`. O código da branch já altera o trigger de conflito para permitir profissionais diferentes no mesmo horário, mas o trigger ainda não foi aplicado em produção. O `PENDENTE` já bloqueia o horário (junto com `CONFIRMADO`), não somente depois da confirmação. O total de cortes por profissional não está nesta entrega; a branch de relatórios está separada.
- **Decisões:** Nenhuma nova decisão fechada. O usuário quer tratar os detalhes antes de integrar; o trabalho continua na branch, sem aplicar migration no banco real.
- **Mudanças:** Apenas esta entrada.
- **Validação:** Revisão do schema (`users` sem telefone), do trigger/consultas de conflito e do fluxo de disponibilidade e confirmação; nenhum teste novo necessário.
- **Pendências:** Definir (1) se o telefone do profissional será obrigatório e se será público para o cliente ou apenas interno; (2) se a disponibilidade exibida será por profissional escolhido (comportamento atual) ou agregada pela loja; (3) se pedido `PENDENTE` continua bloqueando o horário ou se somente `CONFIRMADO` bloqueia; (4) se o ADMIN continua podendo alterar a agenda dos profissionais; (5) quando retomar a branch de relatórios para mostrar a quantidade de cortes por profissional. Se o telefone entrar, será necessária uma migration de `users` em branch, ainda sem aplicação.

## 2026-12-16 — Escolha de profissional no agendamento público e agenda por profissional

- **Status:** Concluído no código, na branch local `feat/agenda-por-profissional`; ainda sem commit/push e sem aplicar a mudança de trigger em produção.
- **Pedido:** Resolver quem atende e para onde vai o pedido quando a loja tem vários profissionais. O usuário escolheu a opção "Cliente escolhe o profissional" no cartão de decisão.
- **Contexto:** O cliente público não escolhia profissional, o pedido nascia sem atribuição e o conflito de horário era por loja, impedindo dois profissionais de atenderem no mesmo horário. O WhatsApp pós-agendamento continua sendo o número da loja; a análise anterior está em `docs/IDEIA_AGENDA_MULTIPROFISSIONAL.md`.
- **Decisão:** Adicionar a etapa "Profissional" no fluxo público, depois do serviço e antes do horário. A lista pública mostra somente id e nome de usuários ativos `ADMIN` e `PROFESSIONAL`. O pedido público passa a enviar `professionalId` (opcional por compatibilidade, exigido pela interface). A regra de conflito/disponibilidade vira por profissional: profissionais diferentes podem atender no mesmo horário; o mesmo profissional e pedidos sem profissional bloqueiam a sobreposição; pedidos sem profissional continuam bloqueando todos. A mesma regra foi aplicada no trigger `check_appointment_conflict`, nos casos de uso de criação/edição e no cálculo de slots público e assistido. O agendamento assistido consulta slots pelo profissional selecionado (ou pelo próprio profissional, quando quem usa é `PROFESSIONAL`). Não há migration de tabela/coluna: a function do trigger está em `database/constraints.sql` e precisa ser aplicada com o fluxo `db:apply:checked`. O WhatsApp continua indo para o número da loja, agora com o nome do profissional na mensagem e no botão "Falar com a loja"; contato direto com o profissional ficou pendente por exigir telefone e consentimento.
- **Mudanças:** Backend: `database/constraints.sql`; novo `shared/utils/appointmentConflict.ts`; `GetPublicTenantController` e `public.routes.ts` (endpoint de profissionais); `CreateAppointmentController/UseCase`, `UpdateAppointmentUseCase`, `GetAvailableSlotsController`, `GetAssistedAvailableSlotsController` e `GetAvailableSlotsUseCase` (profissional e conflito); testes novos/ajustados `publicBookingByProfessional.spec.ts`, `rlsAndConcurrency.spec.ts` e `updateAppointment.spec.ts`. Frontend: `App.tsx`; novos `ProfessionalSelectionPage.tsx` e `ProfessionalCard.tsx`; `BookingContext.tsx`, `useTenant.ts`, `types/index.ts`, `ServiceSelectionPage.tsx`, `SlotSelectionPage.tsx`, `CustomerDataPage.tsx`, `SuccessConfirmationPage.tsx`, `LandingPage.tsx`, `services/appointments.ts`, `AssistedAppointmentDialog.tsx`, `EditAppointmentDialog.tsx` e `HelpWidget.tsx`. E2E `booking-flow.spec.ts` atualizado. Documentação: `API_SPECIFICATION.md`, `DATABASE_MODEL.md`, `TESTING.md`, `ROADMAP.md`, `visao_do_produto.md`, `IDEIA_AGENDA_MULTIPROFISSIONAL.md`, `IDEIA_AJUDA_PUBLICA.md` e esta entrada.
- **Validação:** Banco PGlite limpo com o novo `constraints.sql`. `publicBookingByProfessional.spec.ts` 6/6; `updateAppointment.spec.ts` 12/12; `phase4Step1And2.spec.ts` 7/7; `agendaAccess.spec.ts` 3/3; testes 4 e 5 de `rlsAndConcurrency.spec.ts` passaram. `createAssistedAppointment.spec.ts` 11/12, `phase4Step3.spec.ts` 10/11 e `bookingWindow.spec.ts` tiveram somente falhas em cenários concorrentes que o PGlite não suporta (o CI com PostgreSQL 16 cobre). `typecheck`, `typecheck:e2e`, `lint` e `build` aprovados. No Playwright/Chromium a 390×844 com API simulada: o fluxo público mostrou Ana e Bruno na etapa Profissional, enviou `professionalId` na consulta de slots e no POST, exibiu a profissional na confirmação e gerou o WhatsApp da loja com "com Ana Souza" na mensagem; sem rolagem horizontal nem erros de página.
- **Pendências:** Revisar e autorizar commit/push; aplicar o trigger em produção com role proprietária via `db:apply:checked` (sem migration nova) antes ou junto do deploy, pois o trigger antigo ainda bloqueia profissionais diferentes. Para WhatsApp direto ao profissional, decidir telefone público + consentimento e UI de contato. A ajuda pública e o horário de trabalho individual por profissional continuam no backlog. A branch de relatórios permanece separada e com a migration `0005` não aplicada.

## 2026-12-16 — Limitação de agenda única com vários profissionais

- **Status:** Análise registrada; nada implementado.
- **Pedido:** Entender para quem vai o WhatsApp do agendamento público quando a loja tem dois profissionais, já que o cliente não escolhe profissional, e como tratar melhor essa escolha.
- **Contexto:** Confirmei no código que o trigger de conflito e as consultas de disponibilidade bloqueiam sobreposição por tenant, não por profissional. Com isso, dois profissionais não conseguem atender ao mesmo tempo. O botão de WhatsApp pós-agendamento abre o número da loja (`tenants.phone`) e não envia nada automaticamente; não há escolha aleatória nem telefone de profissional. O cliente público não escolhe profissional e não existe vínculo cliente-profissional. Serviços são da loja e não têm vínculo com profissional.
- **Decisão:** Não alterar o fluxo agora. Registrar três opções: (A) balcão único da loja, ainda exigindo conflito por profissional para atendimentos simultâneos; (B) cliente escolhe o profissional no agendamento; (C) distribuição automática. Para B/C seriam necessárias mudanças no trigger/consultas de conflito (migration), na consulta de horários, no fluxo público e, se o contato for direto com o profissional, telefone + opt-in e regra de notificação. Recomendado resolver conflito por profissional antes de escolher a etapa de profissional; no curto prazo, deixar explícito que o WhatsApp é da loja.
- **Mudanças:** Novo `docs/IDEIA_AGENDA_MULTIPROFISSIONAL.md`; item no backlog do `docs/ROADMAP.md`; esta entrada.
- **Validação:** Revisão do trigger em `database/constraints.sql`, do caso de uso de criação, da consulta de slots e do fluxo público; nenhum teste necessário.
- **Pendências:** Decidir se dois profissionais precisam atender simultaneamente; se sim, escolher entre B (cliente escolhe), C (distribuição automática) ou A com conflito por profissional; definir se a mensagem vai para a loja ou para o profissional e quem autoriza contato público.

## 2026-12-16 — Ideia registrada: ajuda na página pública de agendamento

- **Status:** Concluído (registro e documentação; nada implementado).
- **Pedido:** Confirmar que os serviços são da loja e não do profissional, e registrar a ideia de um botão de ajuda na página pública de agendamento, levando o cliente a falar com o admin/profissional certo, inclusive quando há mais de um admin.
- **Contexto:** O código confirma que `services` pertence ao tenant, sem vínculo com profissional; só ADMIN cadastra/edita e qualquer profissional ativo pode ser atribuído a qualquer serviço ativo. O cliente público não escolhe profissional, então não existe vínculo "cliente do profissional". A API pública só expõe o telefone da loja, não contatos individuais. O botão de ajuda existe apenas no painel autenticado.
- **Decisão:** Não implementar agora. Registrar três opções: (A) ajuda pública com o telefone/WhatsApp da loja, que já é público e não expõe número pessoal; (B) lista pública de contatos com opt-in e contato principal configurável; (C) escolha de profissional no fluxo público, que é uma mudança de produto maior. Recomendar A primeiro e B depois, se houver necessidade real de escolher uma pessoa.
- **Mudanças:** Novo `docs/IDEIA_AJUDA_PUBLICA.md`; item no backlog do `docs/ROADMAP.md`; esta entrada.
- **Validação:** Revisão do schema, controllers de equipe/serviços e página pública; nenhum teste de código necessário.
- **Pendências:** Decidir contato da loja versus lista individual, quem pode ser público, se com dois admins o cliente escolhe ou existe contato principal, e em quais etapas o botão aparece.

## 2026-12-16 — Agenda em calendário, agenda própria do profissional e ADMIN atribuível

- **Status:** Concluído e integrado à `main` em 2026-12-16.
- **Pedido:** Melhorar a visualização da agenda com um calendário; fazer o `PROFESSIONAL` ver só os próprios agendamentos; e considerar que o `ADMIN` também é um profissional (com mais acessos), podendo ser escolhido na agenda e ser ativado/desativado como os serviços.
- **Contexto:** A agenda era só uma lista com filtros, o `PROFESSIONAL` enxergava toda a agenda do tenant e a API aceitava apenas usuários com papel `PROFESSIONAL` como profissionais. O usuário confirmou o calendário mensal + lista do dia e definiu que o `PROFESSIONAL` deve ver somente o dele; o ADMIN pode atender e acumular acessos maiores. O campo `users.active` já existia e permite ativar/desativar o membro.
- **Decisão:** Adicionar alternância Lista/Calendário em Agendamentos: calendário mensal com contagem por dia, navegação de meses, botão Hoje e lista do dia selecionado usando os mesmos cartões e ações. A consulta usa o endpoint existente com o intervalo do mês, sem migration, e agrupa pelo fuso do estabelecimento. O `PROFESSIONAL` passa a ter a lista e a edição/transição restritas aos agendamentos atribuídos a ele; pedidos sem profissional ficam para o `ADMIN` distribuir. Qualquer usuário ativo (`ADMIN` ou `PROFESSIONAL`) pode ser escolhido como profissional; usuários inativos não aparecem. O controle de ativo/inativo continua sendo o `users.active` (desativar tira o acesso e a opção de atendimento). Não foi criado um campo separado para "atende clientes" — o dono que quiser continuar ADMIN e parar de atender ainda precisa de uma decisão futura.
- **Mudanças:** Backend: `ListAppointmentsController` (filtro forçado do `PROFESSIONAL` e 403 ao pedir outro), `UpdateAppointmentStatusController` (só o próprio), `CreateAppointmentUseCase` e `UpdateAppointmentUseCase` (permitem ADMIN ativo e profissional só edita o próprio), novo `agendaAccess.spec.ts`, ajustes em `updateAppointment.spec.ts`, `createAssistedAppointment.spec.ts` e `phase4Step3.spec.ts`. Frontend: novo `AppointmentsCalendar.tsx`; `AppointmentsPage.tsx` (Lista/Calendário, filtros, fuso do tenant, cartões no calendário); filtros de equipe em `AssistedAppointmentDialog` e `EditAppointmentDialog` (ADMIN ativo incluído); `HelpWidget.tsx` (FAQ atualizada, botão compacto no celular); `TeamManagementPage.tsx` (explicação sobre ADMIN ativo). Documentação: `API_SPECIFICATION.md`, `visao_do_produto.md`, `TESTING.md`, `PLANO_REFINAMENTO.md`, `ROADMAP.md` e esta entrada.
- **Validação:** `npm run typecheck`, `npm run lint` (0 erros; 2 avisos `react-refresh` preexistentes) e `npm run build` aprovados. Em banco local PGlite, os testes novos/ajustados passaram: `agendaAccess.spec.ts` 3/3 e `updateAppointment.spec.ts` 11/11; em `createAssistedAppointment.spec.ts` 11/12 e em `phase4Step3.spec.ts` 10/11, sendo as duas falhas apenas os testes concorrentes que o PGlite não suporta (o CI com PostgreSQL 16 cobre esse caso). Em Playwright/Chromium a 390×844, com APIs simuladas: o calendário abriu em dezembro de 2026; o dia 16 mostrou 3 agendamentos, incluindo um de 02:00Z do dia 17 que aparece como 23:00 do dia 16 no fuso de São Paulo; o filtro de profissional mostrou Henrique (ADMIN), Ana e Bruno, não mostrando a profissional inativa; o botão "Hoje" e a navegação de mês funcionaram; o usuário PROFESSIONAL viu apenas os próprios (2 no dia 16, sem o agendamento do ADMIN), sem o seletor de profissional e com a nota "Você está vendo apenas a sua agenda"; sem rolagem horizontal e sem erros de página.
- **Pendências:** Quando a branch de relatórios for retomada, ajustar o filtro/lista de profissionais e as linhas de profissional ativo com zero para incluir ADMINs ativos; a métrica `activeProfessionalCount` da console da plataforma ainda conta somente `role = PROFESSIONAL`. Decidir se o profissional será obrigatório na confirmação, se haverá campo separado de "atende clientes" e se o status `FALTOU` entra no próximo ciclo.

## 2026-12-16 — Ajuda contextual flutuante e contato de suporte

- **Status:** Concluído e integrado à `main` em 2026-12-16.
- **Pedido:** Adicionar um botão flutuante com perguntas e respostas conforme a página em que o profissional está. Se não encontrar a resposta ou houver bug, ter um direcionamento direto para o suporte (celular/WhatsApp ou e-mail), mas deixando o contato como última opção para ele tentar se resolver primeiro.
- **Contexto:** O painel não tinha ajuda dentro do produto; qualquer dúvida exigia suporte por fora. O painel é usado por ADMIN e PROFESSIONAL, com permissões diferentes.
- **Decisão:** Criar o `HelpWidget` dentro do `AdminLayout`, com botão flutuante "Ajuda", perguntas específicas por rota (dashboard, agendamentos, serviços, equipe, clientes, relatórios e configurações) e dúvidas gerais. O contato fica no final, escondido atrás de "Ainda precisa de ajuda?", com WhatsApp e e-mail e mensagem pré-preenchida com a página atual. O painel não fecha ao clicar fora; fecha por X ou Esc. O conteúdo do painel ganhou padding inferior extra para não ficar atrás do botão flutuante.
- **Mudanças:** Novo `frontend/src/components/admin/HelpWidget.tsx`; `frontend/src/layouts/AdminLayout.tsx`; `docs/ROADMAP.md` e esta entrada.
- **Validação:** `npm run typecheck --prefix frontend`, `npm run lint --prefix frontend` (0 erros; 2 avisos `react-refresh` preexistentes) e `npm run build --prefix frontend` aprovados. Em Playwright/Chromium a 390×844, com APIs simuladas: o botão apareceu; o painel abriu como "Ajuda — Dashboard"; a pergunta específica da página e as gerais apareceram; o contato ficou escondido até expandir "Ainda precisa de ajuda?"; os links apontaram para `wa.me/5512991831380` e `mailto:henriqueptbd@gmail.com` com a página na mensagem; clique fora manteve o painel aberto; Esc fechou; ao ir para Agendamentos, apareceu a pergunta específica de agendamentos e não a do dashboard; nenhum erro de página.
- **Pendências:** O contato de suporte está fixo no código do frontend; para trocar no futuro, basta alterar as constantes do componente.

## 2026-12-16 — Destaque da loja e cópia do convite no dashboard

- **Status:** Concluído e integrado à `main` em 2026-12-16.
- **Pedido:** No painel do administrador do negócio, facilitar o envio do link da loja para novos clientes, com um botão que copie o link e dê destaque ao nome da loja no topo da página.
- **Contexto:** O dashboard mostrava apenas a saudação do usuário e não tinha um atalho para divulgar a página pública. O estabelecimento já carrega `name` e `slug` nas configurações, e a página pública fica em `/{slug}`.
- **Decisão:** Substituir o cabeçalho da saudação por um bloco escuro no topo com o nome da loja como título, o link público, a saudação do usuário e o botão "Copiar convite". O botão copia `Agende seu horário no <nome>: <link>` e mostra o estado "Copiado!" por alguns segundos; falha de clipboard gera aviso. O link é derivado de `window.location.origin` + slug, sem URL fixa.
- **Mudanças:** `frontend/src/pages/admin/DashboardPage.tsx`; `docs/ROADMAP.md` e esta entrada.
- **Validação:** `npm run typecheck --prefix frontend`, `npm run lint --prefix frontend` (0 erros; 2 avisos `react-refresh` preexistentes) e `npm run build --prefix frontend` aprovados. Em Playwright/Chromium a 390×844, com APIs simuladas: o nome "Salão do Zé" apareceu como título, o link público foi exibido, o clique copiou exatamente `Agende seu horário no Salão do Zé: http://127.0.0.1:5173/salao-do-ze` e o botão passou a exibir "Copiado!"; sem rolagem horizontal.
- **Pendências:** Decidir se o mesmo atalho deve aparecer em outras telas do painel.

## 2026-12-16 — Ideia registrada: múltiplos serviços no mesmo agendamento

- **Status:** Concluído (registro e documentação; nada implementado).
- **Pedido:** Registrar a possibilidade de a pessoa escolher mais de um serviço no mesmo agendamento (corte + barba + bigode, ou só um deles) e decidir onde guardar isso no banco.
- **Contexto:** Hoje o estabelecimento já pode cadastrar um combo como um serviço único, com duração e preço totais. O que não existe é selecionar serviços avulsos na mesma reserva.
- **Decisão:** Não implementar agora. Registrar duas opções: (A) combo como serviço, que já funciona sem mudança de código; (B) tabela `appointment_services` com linhas e snapshots de nome/preço/duração, deixando o total como soma das linhas. Guardar só o valor final foi descartado por dificultar relatório por serviço, auditoria e comissão por item. Também registrado o impacto em agenda, conflitos, edição e nos relatórios (que precisariam somar as linhas).
- **Mudanças:** Novo `docs/IDEIA_MULTIPLOS_SERVICOS.md`; referência no `docs/PLANO_REFINAMENTO.md` e no backlog do `docs/ROADMAP.md`; esta entrada.
- **Validação:** Revisão de documentação; nenhum teste de código necessário.
- **Pendências:** Decidir combo versus combinação livre, regra de preço/desconto, repetição de serviço, momento da escolha dos serviços e regra de relatório/comissão por linha.

## 2026-12-16 — Atribuição rápida de profissional no cartão do agendamento

- **Status:** Concluído e integrado à `main` em 2026-12-16.
- **Pedido:** Pausar a branch `feat/relatorios` (a migration ainda não foi aplicada pelo proprietário) e seguir com as outras mudanças do plano.
- **Contexto:** Para atribuir um profissional a um agendamento `PENDENTE`/`CONFIRMADO` era preciso abrir a edição completa. Além disso, o filtro de profissional da agenda listava também usuários `ADMIN` e profissionais inativos, embora a API só aceite profissionais ativos na atribuição.
- **Decisão:** Adicionar um seletor "Atribuir" no cartão do agendamento, visível apenas para `ADMIN` em agendamentos `PENDENTE`/`CONFIRMADO` sem profissional, usando o `PATCH /api/v1/admin/appointments/:id` já existente. As opções são somente usuários `PROFESSIONAL` ativos. Não foi criada obrigatoriedade de profissional na confirmação, pois é uma regra de negócio ainda não aprovada. Nenhuma migration ou mudança de backend.
- **Mudanças:** `frontend/src/pages/admin/AppointmentsPage.tsx` (seletor, mutação de atribuição, filtro corrigido para profissionais ativos); `docs/PLANO_REFINAMENTO.md`, `docs/ROADMAP.md` e esta entrada.
- **Validação:** `npm run typecheck --prefix frontend`, `npm run lint --prefix frontend` (0 erros; 2 avisos `react-refresh` preexistentes) e `npm run build --prefix frontend` aprovados. Em Playwright/Chromium a 390×844, com APIs simuladas: o filtro de profissional mostrou apenas Ana e Bruno (não mostrou o ADMIN nem a profissional inativa); o ADMIN viu o seletor no cartão do agendamento `PENDENTE`, a mudança gerou um único `PATCH` com `professionalId`, o cartão passou a mostrar "Profissional: Ana Souza" e o seletor sumiu; um usuário `PROFESSIONAL` não viu o seletor e continuou vendo "Sem profissional atribuído". Sem rolagem horizontal.
- **Pendências:** Decidir se o profissional será obrigatório para confirmar um agendamento; os demais itens da Fase 2 (`FALTOU`, ADMIN como profissional) continuam pendentes de regra e migration.

## 2026-12-16 — Cron de expiração está sendo pulado em produção

- **Status:** Diagnóstico concluído; habilitação pendente de configuração.
- **Pedido:** Conferir as variáveis do workflow de expiração automática, conforme a Fase 0 do plano.
- **Contexto:** O workflow `Expire pending appointments` está ativo, mas as execuções agendadas recentes terminaram em `skipped` (cerca de 2 segundos). O job só roda com `vars.STUDIOFY_EXPIRY_CRON_ENABLED == 'true'`; `gh variable list` e `gh secret list` não retornaram configurações no repositório. A API `/health` continua respondendo 200.
- **Decisão:** Não alterar a configuração agora. Para habilitar corretamente são necessários `STUDIOFY_API_URL=https://studiofy-api.vercel.app`, `STUDIOFY_EXPIRY_CRON_ENABLED=true` e o segredo `STUDIOFY_CRON_SECRET` com o mesmo valor do `CRON_SECRET` configurado no projeto da API na Vercel. Como o valor do segredo não está disponível no ambiente, o workflow permanece pulado.
- **Mudanças:** Nenhum código; anotação na Fase 0 do `docs/PLANO_REFINAMENTO.md` e esta entrada.
- **Validação:** `gh workflow list` (workflow ativo), `gh run list --workflow=expire-appointments.yml` (últimas execuções `skipped`) e `curl /health` (200).
- **Pendências:** Configurar os dois variables e o secret no GitHub; opcionalmente, como plano B, chamar o endpoint autenticado de expiração na abertura da agenda do ADMIN, mas isso não substitui o cron.
## 2026-12-15 — Relatórios por profissional e modais sem fechamento acidental

- **Status:** Implementado no código e validado em ambiente local. Deploy pendente da aplicação da migration `0005` no banco de produção.
- **Pedido:** Impedir que os modais fechem ao clicar/tocar fora da janela (perdendo o que estava digitado) e seguir com a Fase 1 do plano de refinamento: relatórios por profissional, com o padrão confirmado (só `CONCLUIDO` conta como trabalho, valor = preço produzido e `PROFESSIONAL` vê só o próprio relatório).
- **Contexto:** Os modais de agendamento assistido, edição de agendamento, edição de tenant na console e provisionamento fechavam por clique no overlay. A Fase 1 dependia de histórico confiável: preço e duração do serviço eram lidos do catálogo atual, e não havia registro do momento da conclusão. O usuário confirmou o padrão e autorizou seguir com o restante do plano.
- **Decisão:** Remover os handlers de fechamento por overlay, mantendo X/Cancelar/Esc. Adicionar em `appointments` os campos `service_price`, `service_duration_minutes` e `completed_at`, com snapshot gravado na criação e atualizado quando o serviço do agendamento muda. Criar `GET /api/v1/admin/reports/overview` com valores em centavos, períodos no fuso do tenant, `withTenant`, filtro opcional por profissional, `PROFESSIONAL` forçado ao próprio relatório, linha "Sem profissional" e profissionais ativos com zero. Criar a tela `/admin/relatorios` com período, cartões, barras por profissional, quebra por serviço e status, e item no menu/dashboard. Também foram adicionados testes de API e asserções de snapshot/`completedAt`.
- **Mudanças:** `backend/src/db/schema.ts`; migration nova `backend/drizzle/0005_lying_maddog.sql` (com backfill), snapshot e journal; `CreateAppointmentUseCase`, `UpdateAppointmentUseCase`, `UpdateAppointmentStatusController`; `admin.routes.ts`; novo módulo `backend/src/modules/reports/` (use case, controller e `reports.spec.ts`); `createAssistedAppointment.spec.ts` e `phase4Step3.spec.ts` com asserções. Frontend: `App.tsx`, `AdminLayout.tsx`, `DashboardPage.tsx`, novo `ReportsPage.tsx` e `services/reports.ts`, tipos e helpers de formatação; remoção do fechamento por overlay em `AssistedAppointmentDialog`, `EditAppointmentDialog`, `ProvisionPage` e `PlatformDashboardPage`. Documentação: `API_SPECIFICATION.md`, `DATABASE_MODEL.md`, `TESTING.md`, `ROADMAP.md`, `PLANO_REFINAMENTO.md`, `DESIGN_GUIDELINES.md` e esta entrada.
- **Validação:** `npm run typecheck`, `npm run lint` (0 erros; 2 avisos `react-refresh` preexistentes) e `npm run build` aprovados no backend e no frontend. Banco local via PGlite (Postgres 19 WASM): migration `0005` aplicada, `reports.spec.ts` com 5/5 testes aprovados; testes de criação de agendamento confirmaram os snapshots e o teste de conclusão confirmou `completedAt`. A suíte completa não rodou nesse banco alternativo porque o PGlite não suporta bem os testes concorrentes/RLS do projeto; o CI com PostgreSQL 16 deve validar isso depois do push. Teste visual com Playwright em 390×844: página de relatórios sem overflow, cartões/barras/aviso "Sem profissional" renderizados, filtro de período alternando; modal de agendamento permaneceu aberto após clique fora e fechou com Esc.
- **Pendências:** Aplicar a migration `0005` no Neon com credencial owner (`npm run db:apply:checked --prefix backend`), fazer commit/push e acompanhar o CI/deploy. Fases 2 e 3 do plano (status `FALTOU`, ADMIN atribuível como profissional, comissão e exportação) ainda dependem de aprovação das regras de negócio.

## 2026-12-15 — Refinamento visual mobile e transições suaves

- **Status:** Concluído.
- **Pedido:** Melhorar a visualização no celular (muitos textos pequenos, pouco destaque, público não técnico) e adicionar suavidade nas interações: pop-ups e trocas de tela com fade em vez de aparecerem secos.
- **Contexto:** Na leitura do código e no teste visual em 390×844 foram confirmados: `AdminLayout` sem menu no mobile e com a barra fixa cobrindo o início do conteúdo; textos de 10/11px e vários `text-zinc-400` de baixo contraste; campos com 14px (zoom automático no iOS); dashboard com cartões `—`; ausência de transições em modais e rotas; cor principal do tenant (#1ce70d no Salão do Zé) com texto branco em botões e seleções; e a grade de horários pública aninhada em outra grade, ficando com um terço da largura.
- **Decisão:** Aumentar a escala tipográfica global (12/13/15/16px), usar no mínimo `text-zinc-500` para texto de apoio, campos com 16px, alvos de toque de 44px, navegação mobile em gaveta, correção do `pt` do conteúdo, dashboard conectado aos endpoints já existentes e um sistema de movimento leve em CSS com respeito a `prefers-reduced-motion`. O contraste da cor do estabelecimento passou a ser calculado (`getReadableTextColor`/`getAccessibleColorOnLight`) em vez de assumir texto branco. Nenhuma mudança de schema, regra de negócio ou backend.
- **Mudanças:** Novos `frontend/src/utils/color.ts`, `frontend/src/hooks/useAnimatedClose.ts` e `docs/DESIGN_GUIDELINES.md`. Alterados `frontend/src/index.css` e `frontend/tailwind.config.js` (escala, keyframes, `.text-on-primary`/`.text-primary-accessible`, reduced motion); `frontend/src/layouts/AdminLayout.tsx` (drawer, barra fixa, padding, scroll top e fade por rota), `PublicScope.tsx` e `PlatformLayout.tsx` (fade por rota, contraste do tenant); componentes públicos (cabeçalho com telefone formatado e selo "AGENDE ONLINE" condicionado à janela, passo a passo mais claro, cartões de serviço, seletor de datas, grade de horários sem grid aninhado, dados e confirmação); modais de agendamento (entrada e saída animadas via hook), provisionamento e console (entrada); `DashboardPage` com números reais; tipografia/contraste das demais telas do painel, login e console. `docs/PLANO_REFINAMENTO.md` atualizado com o andamento da Fase 0.
- **Validação:** `npm run typecheck --prefix frontend` aprovado; `npm run lint --prefix frontend` com 0 erros (os 2 avisos `react-refresh` são preexistentes); `npm run build --prefix frontend` aprovado (aviso preexistente de bundle > 500 kB). Teste visual com Playwright/Chromium em 390×844: sem overflow horizontal nas telas verificadas; barra superior do painel termina em 69px e o título começa em 102px; CTA pública calculada com cor de texto `rgb(9,9,11)` sobre `rgb(28,231,13)`; input de 16px; grade de horários com 350px de largura e 3 colunas de 110px; animações `page-fade`, `dialog-in` e `overlay-in` aplicadas; menu mobile abre/fecha; modal fecha com Esc. O fluxo público usou apenas GET nos dados públicos do deploy; o painel foi verificado com APIs simuladas no Playwright (não houve login, escrita ou envio de formulário). E2E completo não foi reexecutado porque exige o banco local de teste.
- **Pendências:** Fazer commit/push/redeploy (não executado por falta de autorização); implementar a Fase 1 (relatórios) e a migration com aprovação; conferir o cron de expiração; animar a saída dos modais da console e do provisionamento; rodar o E2E completo no CI/local com banco.

## 2026-12-15 — Plano de refinamento com foco em relatórios por profissional

- **Status:** Concluído (análise e plano); nenhuma implementação, migration ou alteração de regra de negócio.
- **Pedido:** Contextualizar o StudioFy depois de colocado online e montar um plano de refinamento, com foco na futura área de relatórios que mostra quanto os profissionais trabalharam.
- **Contexto:** Projeto publicado em `https://studiofy-nine.vercel.app` (frontend) e `https://studiofy-api.vercel.app` (API), com banco no Neon. Em 2026-12-15, `/`, `/health` e `/api/v1/public/tenants/salao-do-ze` responderam com sucesso. A leitura do código confirmou: dashboard com cartões fixos e texto "Integração pendente"; nenhuma rota/tela de relatório; layout administrativo sem navegação no mobile (só logo e sair); `appointments` sem snapshot de preço/duração, sem `completedAt` e sem status de falta; `professionalId` nasce nulo no agendamento público e a API só aceita papel `PROFESSIONAL`; o workflow de expiração depende de variável de repositório e segredos para rodar.
- **Decisão:** Não implementar agora. Registrar um plano em fases em `docs/PLANO_REFINAMENTO.md`, recomendando: Fase 0 (navegação mobile, dashboard com dados reais, conferir cron, atualizar roadmap), Fase 1 (snapshot de preço/duração + `completedAt`, API de relatório por profissional com RLS e fuso do tenant, tela com período e "Sem profissional"), Fase 2 (atribuição obrigatória, status FALTOU, ADMIN atribuível, permissões) e Fase 3 (comissão e exportação). Métricas recomendadas: só `CONCLUIDO` conta como trabalho; horas = duração prevista dos serviços concluídos; valor = "valor produzido", não recebido, porque não há pagamentos no sistema. As decisões de regra de negócio e a migration ficam pendentes de aprovação humana.
- **Mudanças:** Novo `docs/PLANO_REFINAMENTO.md` e esta entrada. Nenhum código de aplicação alterado.
- **Validação:** Leitura do código, do schema, do roadmap e do worklog; chamadas somente leitura aos endpoints públicos do deploy (`/`, `/health` e dados públicos do tenant). Testes, lint e build não reexecutados nesta análise.
- **Pendências:** Confirmar com o usuário: o que conta como trabalho (somente CONCLUIDO), se o relatório deve incluir valor/comissão, se PROFESSIONAL vê o próprio relatório e se o dono que atende deve ser atribuível. Depois implementar Fase 0 e Fase 1; qualquer migration exige aprovação.

## 2026-12-15 — Salão do Zé "não encontrado" no deploy por causa de barra no CORS

- **Status:** Concluído.
- **Pedido:** Investigar por que `https://studiofy-nine.vercel.app/salao-do-ze` dizia que o estabelecimento não existia, mesmo com o salão criado no banco Neon.
- **Contexto:** O tenant `salao-do-ze` existe e a API pública `https://studiofy-api.vercel.app/api/v1/public/tenants/salao-do-ze` responde 200 com os serviços. O problema era o CORS: `FRONTEND_URL` na Vercel estava com barra no final, então a API devolvia `Access-Control-Allow-Origin: https://studiofy-nine.vercel.app/`, que o navegador não aceita, e o frontend exibia "Estabelecimento não encontrado ou indisponível".
- **Decisão:** Normalizar `FRONTEND_URL` no parse de ambiente, removendo barras finais, para que uma barra acidental na configuração não quebre o CORS. Atualizada a orientação no guia de deploy.
- **Mudanças:** `backend/src/config/env.ts` e `docs/DEPLOY_VERCEL.md`.
- **Validação:** `npm run typecheck --prefix backend`, `npm run lint --prefix backend` e `npm run build --prefix backend` aprovados. Smoke test do servidor compilado com `FRONTEND_URL=https://studiofy-nine.vercel.app/`: preflight e `/health` devolveram `Access-Control-Allow-Origin: https://studiofy-nine.vercel.app` sem barra.
- **Pendências:** Fazer `git push` e redeploy do backend na Vercel; o frontend já está apontando para `https://studiofy-api.vercel.app/api/v1`.

## 2026-12-15 — Segundo ajuste de import para o build na Vercel (`express-rate-limit`)

- **Status:** Concluído.
- **Pedido:** Corrigir novo erro de deploy: `TS2349` em `src/shared/middlewares/rateLimiter.ts` (`typeof import(".../express-rate-limit/dist/index") has no call signatures`).
- **Contexto:** Mesmo sintoma do `helmet`: o builder da Vercel resolve o import default de pacotes com `exports` ESM/CJS como namespace, então `import rateLimit from 'express-rate-limit'` deixa de ser chamável na checagem dele.
- **Decisão:** Trocar para o export nomeado `import { rateLimit } from 'express-rate-limit'`, disponível tanto no entrypoint ESM quanto no CJS.
- **Mudanças:** `backend/src/shared/middlewares/rateLimiter.ts`.
- **Validação:** `npm run typecheck`, `npm run lint --prefix backend` e `npm run build --prefix backend` aprovados. Smoke test do servidor compilado: `/health` 200 com headers do helmet e `POST /api/v1/auth/login` retornou 400 de validação com headers `RateLimit-Policy: 100;w=900`, provando que o middleware carregou.
- **Pendências:** Fazer `git push` e redeploy do backend na Vercel.

## 2026-12-15 — Correção do build do backend na Vercel

- **Status:** Concluído.
- **Pedido:** Corrigir o erro de deploy do backend na Vercel: `TS2349` ao chamar `helmet()` (`typeof import(".../helmet/index") has no call signatures`).
- **Contexto:** O builder da Vercel resolve os tipos do `helmet` como namespace, então o import default usado em `src/server.ts` não era tipado como função chamável, mesmo passando no `tsc` local. Além disso, o `app.listen` rodava direto no módulo, sem exportar o app para a detecção automática do Express.
- **Decisão:** Importar `helmet` como namespace e extrair a factory com fallback de runtime (`helmetModule.default ?? helmetModule`), mantendo o comportamento local e funcionando em ESM/CJS. Exportar `app` como default e só chamar `app.listen` fora da Vercel (`!process.env.VERCEL`).
- **Mudanças:** `backend/src/server.ts`.
- **Validação:** `npm run typecheck`, `npm run lint --prefix backend` e `npm run build --prefix backend` aprovados. Smoke test com o servidor compilado: `GET /health` respondeu 200 com cabeçalhos do helmet e CORS. Nenhum segredo usado (valores locais falsos).
- **Pendências:** Fazer `git push` dos commits e redeploy do backend na Vercel.

## 2026-12-15 — Preparação do deploy na Vercel

- **Status:** Concluído.
- **Pedido:** Publicar o StudioFy na Vercel para testar pelo celular.
- **Decisão:** Manter o backend como projeto Vercel separado com Root Directory `backend` (detecção automática do Express) e o frontend com Root Directory `frontend` (Vite), usando `VITE_API_URL` para apontar para a API publicada. Adicionar rewrite SPA no frontend para o React Router e documentar o passo a passo, variáveis de ambiente e conexão de CORS.
- **Mudanças:** Novo `frontend/vercel.json` (fallback para `index.html`) e `docs/DEPLOY_VERCEL.md` (guia de deploy e teste no celular). Nenhum segredo incluído.
- **Validação:** `npm run build` e `npm run lint` já aprovados nesta data; configuração do Vercel é apenas rewrite estático. Deploy real não executado (depende de push e conta Vercel do usuário).
- **Pendências:** Fazer `git push`, importar os dois projetos na Vercel e configurar as variáveis de ambiente conforme o guia.

## 2026-12-15 — Edição de agendamento pelo painel (serviço, horário e profissional)

- **Status:** Concluído.
- **Pedido:** Adicionar um botão para o profissional/administrador alterar um agendamento existente — mudar serviço, dia/horário ou profissional — para casos em que o cliente troca a opção de corte ou o horário.
- **Contexto:** O painel só permitia criar agendamentos assistidos e alterar status; qualquer mudança de serviço ou horário exigia cancelar e recriar.
- **Decisão:** Criar `PATCH /api/v1/admin/appointments/:id` (Zod estrito, ao menos um campo) aceitando apenas agendamentos `PENDENTE`/`CONFIRMADO`. `ADMIN` atribui/remove qualquer profissional ativo do tenant; `PROFESSIONAL` edita apenas o próprio agendamento ou um sem profissional e é atribuído a si ao editar (tentar atribuir outro retorna 403). Validar serviço ativo do tenant (mantendo permitido o serviço atual mesmo inativo), recomputar `endTime`, exigir 2h de antecedência quando o horário muda, respeitar expediente e bloquear conflito com `409 SLOT_UNAVAILABLE` (checagem exclui o próprio agendamento e a trigger do banco também cobre UPDATE). O endpoint de horários disponíveis ganhou `excludeAppointmentId`. No frontend, botão "Editar" nos cartões elegíveis abre um modal pré-preenchido com serviço, data/horário (convertidos pelo timezone do tenant), profissional (apenas ADMIN) e slots sem conflito com o próprio agendamento.
- **Mudanças:** Novos `backend/src/modules/appointments/useCases/updateAppointment/UpdateAppointmentUseCase.ts`, `UpdateAppointmentController.ts`, `updateAppointment.spec.ts` e `frontend/src/components/admin/EditAppointmentDialog.tsx`. Alterados `GetAvailableSlotsUseCase.ts`, `GetAssistedAvailableSlotsController.ts`, `admin.routes.ts`, `frontend/src/services/appointments.ts`, `frontend/src/types/index.ts`, `frontend/src/utils/timezone.ts` e `frontend/src/pages/admin/AppointmentsPage.tsx`. Documentação atualizada em `docs/API_SPECIFICATION.md` e `docs/TESTING.md`.
- **Validação:** `npm run typecheck` aprovado; `npm run lint` com 0 erros (2 avisos `react-refresh` preexistentes); `npm run build` aprovado (aviso preexistente de bundle > 500 kB); suíte Vitest completa contra PostgreSQL local descartável com role restrita: **15 arquivos e 101 testes aprovados** (10 novos em `updateAppointment.spec.ts`). Cluster temporário removido ao final.
- **Pendências:** Nenhuma.

## 2026-12-14 — Data e horário do agendamento com destaque para o profissional

- **Status:** Concluído.
- **Pedido:** Na lista de agendamentos do painel do dono, o dia e o horário apareciam em cinza claro e fonte pequena, com pouca legibilidade.
- **Contexto:** O `AppointmentCard` exibia `data às hora` em `text-xs text-zinc-400`, e os demais metadados do cartão (duração, profissional) também usavam cinza claro.
- **Decisão:** Transformar data e horário em dois chips: dia da semana + data em pílula cinza com ícone de calendário (12px, semibold, `zinc-700`) e horário em pílula verde (`emerald-50`/`emerald-800`, 14px, bold) com ícone de relógio, mantendo o layout responsivo. Também foi reforçado o contraste do nome do serviço, duração e profissional na faixa inferior.
- **Mudanças:** `frontend/src/pages/admin/AppointmentsPage.tsx` (imports de ícones e bloco de data/horário no `AppointmentCard`).
- **Validação:** `npm run typecheck --prefix frontend`, `npm run lint --prefix frontend` (0 erros; 2 avisos preexistentes) e `npm run build --prefix frontend` aprovados. Verificação visual em Chrome headless na rota `/admin/agendamentos` com o tenant `salao-do-ze`: chips renderizados (`ter., 15/12/2026` 12px/600 `#3f3f46` em `#f4f4f5`; `11:30` 14px/700 `#065f46` em `#ecfdf5`).
- **Pendências:** Nenhuma.

## 2026-12-14 — Sessão expirada (15m) travava Configurações e cadastro de serviço sem aviso

- **Status:** Concluído.
- **Pedido:** Após criar o estabelecimento no banco novo, o cadastro de serviço falhava e a tela de Configurações exibia "Não foi possível carregar as configurações"; entender o que estava faltando.
- **Contexto:** O provisionamento e os dados do tenant `salao-do-ze` estavam íntegros no banco (tenant, admin e RLS corretos), e os endpoints respondiam 200/201 com um token novo. A causa era o `JWT_EXPIRES_IN` padrão de `15m` (não definido no `.env`): o token emitido no provisionamento expirava em 15 minutos e, sem tratamento de 401 no frontend, todas as telas apenas mostravam erro genérico. O tenant provisionado também nasce sem `schedule_configs`; a aba Horários preenche o padrão 09:00–18:00, mas é necessário salvar para a agenda pública gerar slots.
- **Decisão:** Adicionar tratamento de 401 nos clientes Axios do painel do estabelecimento e da Console Superadmin: limpar o armazenamento de sessão, avisar "Sua sessão expirou. Entre novamente." e redirecionar para o login, em vez de deixar as telas travarem. O tempo de expiração continua configurável por `JWT_EXPIRES_IN`/`PLATFORM_JWT_EXPIRES_IN`; documentado nos dois `.env.example`.
- **Mudanças:** `frontend/src/services/api.ts` e `frontend/src/services/platformApi.ts` (interceptor de resposta 401, ignorando as rotas de login); `.env.example` e `backend/.env.example` (`JWT_EXPIRES_IN`); esta entrada.
- **Validação:** `npm run typecheck --prefix frontend`, `npm run lint --prefix frontend` (0 erros; 2 avisos `react-refresh` preexistentes) e `npm run build --prefix frontend` aprovados. Endpoints `/api/v1/admin/settings` e `/api/v1/admin/services` verificados contra o Neon novo com token recém-assinado: 200/201, incluindo criação e remoção de um serviço temporário. Nenhum segredo lido ou impresso.
- **Pendências:** Adicionar `JWT_EXPIRES_IN=8h` (e, se usar a Console, `PLATFORM_JWT_EXPIRES_IN=8h`) em `backend/.env` e reiniciar `npm run dev`; no estabelecimento novo, salvar a aba Horários em Configurações antes de testar o agendamento público.

## 2026-12-14 — Caminho de bootstrap em banco Neon novo (descartando o banco antigo)

- **Status:** Concluído; procedimento validado em PostgreSQL descartável. Nada executado no Neon real.
- **Pedido:** Em vez de recuperar o banco antigo, apagar tudo no Neon, criar um banco novo e começar do zero com o mínimo de passos manuais.
- **Decisão:** Reutilizar o `db:reset` como bootstrap: em um banco novo ele apaga schemas vazios, aplica migrations/RLS/constraints, concede grants à role da aplicação, valida e roda o seed. O único passo manual no provedor é criar a role restrita `studiofy_app`, porque a API precisa de uma role sem `BYPASSRLS` (consultas como a de clientes dependem do RLS). `MIGRATION_DATABASE_URL` continua sendo a URL do `neondb_owner` e `DATABASE_URL` a do `studiofy_app`.
- **Mudanças:** Nenhum código alterado neste passo; apenas esta entrada.
- **Validação:** Em PostgreSQL 16 descartável com banco recém-criado (schema `public` pertencente a `pg_database_owner`, sem tabelas) e role `studiofy_app` criada só com `CREATE ROLE ... NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS`: `db:reset -- --seed` concluiu com 8 tabelas, 4 migrations, RLS 5/5, dois triggers e seed. Consulta como `studiofy_app` sem `app.current_tenant_id` recebeu erro de parâmetro não configurado, provando que o RLS está valendo para a role da API.
- **Pendências:** Executar o procedimento no Neon novo (criar projeto, criar role, preencher `MIGRATION_DATABASE_URL`, `DATABASE_URL` e `PLATFORM_JWT_SECRET`, rodar `npm run db:reset -- --seed` e `npm run dev`).

## 2026-12-14 — `db:reset` aceita `DATABASE_URL` como fallback, mas só com preflight de ownership

- **Status:** Concluído; validado em PostgreSQL descartável. Nenhuma alteração no banco real.
- **Pedido:** Não existe `MIGRATION_DATABASE_URL` configurada no `.env`; usar o que já está disponível (`DATABASE_URL`) para executar o reset.
- **Contexto:** `backend/.env` tem apenas `DATABASE_URL` com a role `studiofy_app`. Consulta somente leitura ao Neon confirmou que essa role não tem `CREATE` no banco nem ownership de `public`/`drizzle` (o dono é `neondb_owner`), então ela não consegue apagar os schemas — e, mesmo se conseguisse, as tabelas nasceriam sob posse da role da aplicação e o RLS não valeria para ela (as tabelas não usam `FORCE ROW LEVEL SECURITY`).
- **Decisão:** Manter o `db:reset` aceitando `DATABASE_URL` quando `MIGRATION_DATABASE_URL` não existe (com a fonte exibida no destino), mas fazer o preflight recusar quando a credencial de exclusão é a mesma role de aplicação. O reset continua exigindo uma credencial owner para o `DROP`, que na Neon está disponível no painel (Connect → role `neondb_owner`, ou Roles → reset de senha).
- **Mudanças:** `backend/src/db/resetDatabase.ts` (fallback na resolução do alvo, fonte dinâmica no aviso, checagem de role de exclusão igual à role de aplicação e mensagem do preflight apontando o painel do provedor). `docs/TESTING.md` e `docs/MIGRATION_GUIDE_SUPERADMIN.md` atualizados.
- **Validação:** `npm run typecheck` e `npm run lint` aprovados. Em PostgreSQL descartável: fluxo com duas credenciais (owner em `MIGRATION_DATABASE_URL`, `studiofy_app` em `DATABASE_URL`) revalidado com reset completo + `--seed` (8 tabelas, 4 migrations, RLS 5/5, 2 triggers). Sem `MIGRATION_DATABASE_URL`, `--check-only` recusa corretamente tanto com owner em `DATABASE_URL` (bloqueado por ser a mesma role de aplicação) quanto com `studiofy_app` (sem `CREATE`/ownership). `--check-only` contra o Neon real confirmou as três pendências de privilégio da role `studiofy_app`.
- **Pendências:** Copiar a connection string do `neondb_owner` no painel do Neon para `MIGRATION_DATABASE_URL` em `backend/.env` (ou redefinir a senha dessa role) e então rodar `npm run db:reset -- --check-only` e `npm run db:reset -- --seed`.

## 2026-12-13 — Helper de recriação do banco (`db:reset`) e trava da suíte contra banco remoto

- **Status:** Concluído; validado em PostgreSQL descartável. Nenhuma alteração no banco real.
- **Pedido:** Dado que o banco de desenvolvimento é descartável e será apagado de qualquer forma, criar um caminho seguro para recriá-lo do zero, sem imprimir credenciais e sem risco de atingir o banco errado.
- **Contexto:** O `42501` vem de falta de credencial de owner, não de schema danificado; ainda assim o banco acumulou resíduo de testes (`studio-flow-*`, `tenant-a-*`, `team-test-*`). A suíte Vitest rodava contra o Neon real, porque lia `DATABASE_URL` do `backend/.env` sem nenhuma verificação de destino — essa era a origem da poluição.
- **Decisão:** Criar `npm run db:reset` que (a) exige `MIGRATION_DATABASE_URL` e nunca reaproveita `DATABASE_URL` para DDL, (b) usa `DATABASE_URL` somente para descobrir a role de aplicação e aplicar os grants, (c) mostra apenas host/banco/fonte, (d) exige a frase digitada `EXCLUIR <host>/<banco>`. A suíte passou a falhar fechada via `setupFiles`, aceitando apenas PostgreSQL loopback com banco terminado em `_test`/`_e2e`. Os grants do reset seguem o mesmo conjunto amplo do CI (`SELECT, INSERT, UPDATE, DELETE`); a proteção da trilha da plataforma fica com o trigger `trg_platform_audit_immutable`, e o endurecimento para produção continua sendo a seção de permissões mínimas do guia.
- **Mudanças:** Novos `backend/src/db/environment.ts` (carregador de `.env` compartilhado), `backend/src/db/resetDatabase.ts` (`db:reset`, com `--dry-run`, `--check-only` e `--seed`) e `backend/src/test/requireLocalDatabase.ts` (trava da suíte). Ajustados `backend/src/db/applyMigrations.ts` (passa a importar o carregador compartilhado, sem mudança de comportamento), `backend/vitest.config.ts`, `backend/package.json` e `package.json` da raiz. `docs/TESTING.md` e `docs/MIGRATION_GUIDE_SUPERADMIN.md` documentam a trava, o helper e a diferença entre os grants de reset e os grants mínimos de produção.
- **Validação:** `npm run typecheck` e `npm run lint` aprovados (0 erros; os 2 avisos `react-refresh` são preexistentes). Em contêiner `postgres:16-alpine` descartável (`studiofy_reset_test`, role restrita `studiofy_app`): `--dry-run` e `--check-only` aprovados; execução sem `MIGRATION_DATABASE_URL` recusa; reset completo apagou o resíduo e reconstruiu 8 tabelas, 4 migrations, RLS 5/5 e os dois triggers, com grants conferidos; `db:seed` populou `studiofy-demo`. Suíte completa contra o banco recém-criado: 14 arquivos e 91 testes aprovados. Sem banco local configurado, a trava aborta com mensagem explícita ao apontar para o Neon.
- **Pendências:** O default SQL `CURRENT_DATE + 30` de `tenants.public_booking_until` é avaliado no fuso do servidor do banco; entre 21h e 0h (America/Sao_Paulo) ele produz um dia a mais em relação ao fuso do tenant. O provisionamento real envia a data explicitamente, então o efeito atinge apenas inserções diretas (seed/fixtures). O teste de janela passou a comparar com o default lido do banco em vez de assumir o calendário de São Paulo. Falta ainda criar role/grants e o primeiro platform admin no Neon, configurar `PLATFORM_JWT_SECRET` e `MIGRATION_DATABASE_URL` com credencial de owner, e decidir quando rodar o reset no banco real.



## 2026-12-13 — Decisão: recriar o banco do zero ou migrar o existente

- **Status:** Concluído; nenhuma alteração no banco real.
- **Pedido:** Avaliar se apagar todo o banco e recriá-lo deixaria a aplicação das migrations pendentes mais fácil.
- **Contexto:** O bloqueio atual é `42501` na role `studiofy_app`, sem `MIGRATION_DATABASE_URL` configurada. Era preciso saber se o conteúdo do banco justificaria um recomeço e se isso reduziria o trabalho.
- **Decisão:** Recomendado **não recriar**. Consulta de catálogo somente leitura mostrou que `neondb_owner` já existe, com `CREATEROLE`/`CREATEDB`, e é dono de `public` e `drizzle`; portanto o `42501` é apenas falta de credencial, não de schema. Recriar o banco manteria obrigatórias todas as etapas de role restrita, grants, migrations, RLS/constraints, seed e platform admin, além de trocar a URL em todos os ambientes. Alternativa de ensaio sem risco: branch do Neon. Alternativa destrutiva: `npm run db:rls` em banco vazio aplica `0000→0004` e reaplica `rls.sql`/`constraints.sql` em um passo, seguido de recriação da role `studiofy_app` com o SQL já presente em `.github/workflows/ci.yml`.
- **Mudanças:** Nenhum código alterado; apenas esta entrada.
- **Validação:** Contagens aproximadas via `pg_class.reltuples` (sem bypass de RLS): `tenants` 44, `users` 29, `appointments` 28, `schedule_configs` 98, `services` 32, `customers` 6. A maioria dos tenants é resíduo de testes automatizados (`studio-flow-*`, `tenant-a-*`, `team-test-*`); apenas `barbearia-do-ze`, `studiofy-demo`, `studiofy-teste` e `barbearia do jao` aparentam ser reais. Confirmado que a suíte Vitest executa contra o Neon real, o que explica esses registros.
- **Pendências:** Copiar a connection string do `neondb_owner` no Neon para `MIGRATION_DATABASE_URL` e seguir o guia; mover a execução dos testes para um banco local/descartável para parar de poluir o Neon; decidir se os tenants de teste devem ser removidos depois da migration.

## 2026-12-13 — Revisão do estado do projeto e confirmação das migrations pendentes

- **Status:** Concluído; diagnóstico apenas, nada aplicado ou alterado no banco real.
- **Pedido:** Revisar como o projeto está depois de um período parado, lembrando que havia migrations pendentes e um atalho que lê credenciais do `.env` sem expô-las.
- **Contexto:** A última alteração versionada é de 2026-11-07 (`5f655be`) e havia duas modificações locais não commitadas (`backend/.env.example` e este WORKLOG). O atalho `npm run db:apply:checked` existe justamente para ler `MIGRATION_DATABASE_URL`/`DATABASE_URL` do `.env` e barrar execução sem privilégio.
- **Decisão:** Validar apenas com comandos não destrutivos: `typecheck`, `lint`, `build`, `db:apply:checked -- --dry-run`/`--check-only` e consultas de catálogo somente leitura no Neon, sem imprimir URLs, usuários ou senhas e sem executar a suíte Vitest contra o banco real.
- **Mudanças:** Nenhum código alterado; apenas esta entrada.
- **Validação:** `npm run typecheck`, `npm run lint` (0 erros, 2 avisos `react-refresh`) e `npm run build` aprovados. `db:apply:checked -- --dry-run` mostra `neondb` usando `DATABASE_URL` (a variável `MIGRATION_DATABASE_URL` não existe em `backend/.env`) e `--check-only` falha com `42501`: o `drizzle` schema não é legível pela role `studiofy_app`. Consulta somente leitura confirmou que o banco real ainda tem só as 6 tabelas originais: `platform_admins`/`platform_audit_logs` não existem e `tenants` não tem `status`, `paused_at`, `archived_at` nem `public_booking_until` — ou seja, `0003` e `0004` continuam pendentes, enquanto RLS e `trg_appointment_conflict` já estão ativos. `npm audit --omit=dev` (backend) reporta 6 vulnerabilidades (1 crítica em `proxy-addr`, 3 altas em `body-parser`, `drizzle-orm` e `zod`).
- **Pendências:** Como o código da `main` consulta `tenants.status` e `public_booking_until` em rotas centrais, uma API publicada com esse código contra o Neon atual falha nessas rotas até as migrations serem aplicadas. Falta configurar `MIGRATION_DATABASE_URL` com role proprietária, `PLATFORM_JWT_SECRET`, `PLATFORM_JWT_EXPIRES_IN` e `CRON_SECRET`; aplicar os `GRANT` do guia; criar o primeiro platform admin; e tratar as dependências vulneráveis.

## 2026-11-14 — Conferência das migrations pendentes e do helper `db:apply:checked`

- **Status:** Concluído; nenhuma migration executada no banco real.
- **Pedido:** Analisar o projeto para identificar quais migrations faltam aplicar e validar o atalho preparado para isso (`db:apply:checked`).
- **Contexto:** As migrations `0003_familiar_shockwave` (Console Superadmin) e `0004_public_booking_until` (janela pública) foram validadas apenas em `studiofy_e2e`. A tentativa anterior contra o Neon falhou com `42501 permission denied for database neondb`, e o atalho foi criado justamente para evitar digitar URLs e para barrar execução sem privilégio.
- **Decisão:** Conferir primeiro a integridade do histórico Drizzle e a paridade schema↔migrations; depois exercitar o atalho ponta a ponta em um PostgreSQL local descartável (inclusive reaplicação de RLS/constraints), em vez de tocar no banco real. Nenhuma migration foi aplicada em produção e nenhuma credencial foi lida ou exibida — apenas os nomes das variáveis de `backend/.env`.
- **Mudanças:** Nenhum código de aplicação alterado. Corrigido apenas `backend/.env.example`, que não documentava `PLATFORM_JWT_SECRET` nem `PLATFORM_JWT_EXPIRES_IN` (exigidos pela Console Superadmin e já presentes em `src/config/env.ts` e no `.env.example` da raiz).
- **Validação:** `npx drizzle-kit check` aprovado e geração em cópia isolada sem nenhuma alteração de schema, confirmando que `0003`/`0004` são as únicas migrations pendentes e que o schema Drizzle já está em sincronia. `db:apply:checked -- --dry-run` e `--check-only` aprovados contra o PostgreSQL descartável, e a execução completa aplicou `0000`, `0002`, `0003` e `0004`, reaplicou `rls.sql`/`constraints.sql` e terminou com exit 0. Pós-checagem confirmou as colunas de lifecycle, `public_booking_until` `NOT NULL` com default `CURRENT_DATE + 30`, as duas tabelas novas, RLS ativa nas cinco tabelas de negócio, `trg_appointment_conflict`, `trg_platform_audit_immutable` bloqueando `UPDATE`/`DELETE`, e o ledger Drizzle com 4 registros. Reaplicar `db:rls` foi idempotente. Suíte do backend executada contra o banco migrado com role restrita sem `SUPERUSER`/`BYPASSRLS`: 14 arquivos e 91 testes aprovados; com a role `postgres` local apenas os 3 testes de RLS falham, como esperado.
- **Pendências:** Configurar `MIGRATION_DATABASE_URL` com uma role proprietária no Neon e então rodar `npm run db:apply:checked -- --check-only` seguido de `npm run db:apply:checked`, aplicar os `GRANT` do guia (`platform_admins`, `platform_audit_logs`, `tenants`), definir `PLATFORM_JWT_SECRET`/`PLATFORM_JWT_EXPIRES_IN` e criar o primeiro platform admin. O `meta/_journal.json` tem um salto no índice 1 (não existe `0001_*.sql`); o Drizzle aceita o histórico, mas a lacuna deve ser registrada. `docs/DATABASE_MODEL.md` continua sem descrever as tabelas da Console Superadmin. A suíte local herdar o `.env` de produção continua sendo a causa das falhas observadas fora de um banco local.

## 2026-11-07 — Agendador de expiração de agendamentos

- **Status:** Implementado, validado localmente e publicado diretamente na `main`.
- **Pedido:** Automatizar a expiração de solicitações pendentes e publicar o commit diretamente na `main`.
- **Contexto:** A rotina já existia no backend, mas não tinha agendador externo. A expiração deve ocorrer em até 12 horas ou 1 hora antes do início, e a ação manual do ADMIN não pode atravessar tenants.
- **Decisão:** Usar GitHub Actions nos minutos 7, 22, 37 e 52 de cada hora (UTC), chamando endpoint interno com `CRON_SECRET` independente de JWT. O workflow fica desativado até a configuração explícita de URL, secret e flag de habilitação.
- **Mudanças:** Registrada a rota `/api/v1/internal/jobs/expire-pending-appointments`; criada autenticação Bearer dedicada com comparação segura; ajustado o job para varredura global ou escopo opcional por tenant; rota manual ADMIN passa o `tenantId` autenticado; workflow com HTTPS, timeout, retentativas e concorrência serializada. Atualizados API Spec, CI, segurança, testes, exemplos de ambiente e roadmap.
- **Validação:** `npm test`: 14 arquivos e 91 testes aprovados; typecheck e lint do backend aprovados; `npm run lint` sem erros (dois avisos preexistentes de Fast Refresh); `npm run build` aprovado (mantido aviso preexistente de bundle frontend acima de 500 kB); Prettier e `git diff --check` aprovados. A integração de expiração rodou em clone local descartável `_e2e` com role sem `BYPASSRLS`; grants temporários para tabelas da console foram aplicados somente nesse clone porque a cópia local original não os tinha. Banco e role temporários foram removidos. Nenhuma migration foi executada em produção.
- **Publicação:** Commit direto na branch `main`, sem PR, conforme autorização.
- **Pendências:** Depois do deploy, definir `CRON_SECRET` no host da API, cadastrar `STUDIOFY_API_URL` e o mesmo valor em `STUDIOFY_CRON_SECRET`, habilitar `STUDIOFY_EXPIRY_CRON_ENABLED=true` e executar manualmente o workflow para confirmar a primeira chamada. Até lá, a automação permanece inativa.

## 2026-11-06 — Helper seguro para migrations via .env

- **Status:** Concluído; nenhuma migration executada no banco real.
- **Pedido:** Criar um comando que leia `.env` e aplique migrations sem digitar URLs de conexão no terminal.
- **Contexto:** O proprietário possui `DATABASE_URL`, mas a tentativa anterior retornou `42501 permission denied for database neondb`; uma role de aplicação pode não ter ownership/DDL suficiente.
- **Decisão:** Criado `db:apply:checked`, que procura `.env` em `backend/` e na raiz (variáveis exportadas têm prioridade), prefere `MIGRATION_DATABASE_URL` e só considera `DATABASE_URL` após preflight somente de leitura e confirmação explícita. O preflight valida `CREATE`, ledger Drizzle e ownership das tabelas/funções usadas. O runner só inicia após confirmação do host/banco e frase final; não gera migrations nem exibe URLs/segredos. Sem privilégios, aborta sem iniciar DDL.
- **Mudanças:** Novo `backend/src/db/applyMigrations.ts`, helpers/testes em `backend/src/db/migrationSafety.ts`, scripts no pacote raiz/backend, runner de migrations desacoplado de segredos JWT e com fechamento da conexão em falhas; guia manual e instruções internas atualizados.
- **Validação:** Typecheck/lint do backend e 5 testes unitários do helper aprovados; `--dry-run` testado com URL fictícia, confirmando que mostra host/banco sem exibir usuário, senha ou URL e sem conectar. Nenhum `.env` real estava presente no sandbox; nenhuma conexão ou migration foi feita em produção.
- **Pendências:** Executar primeiro `npm run db:apply:checked -- --check-only` no checkout do proprietário. Se a role em `DATABASE_URL` não passar no preflight, solicitar ao provedor/administrador uma credencial temporária com privilégios de migration e configurá-la em `MIGRATION_DATABASE_URL`; o helper não consegue elevar permissões.

## 2026-11-06 — Liberação progressiva da agenda

- **Status:** Concluído e validado localmente.
- **Pedido:** Seguir a recomendação aprovada para que ADMIN e PROFESSIONAL controlem até que data a agenda pública fica disponível, mantendo o agendamento assistido fora desse limite.
- **Contexto:** O backend limitava o público a 30 dias fixos e o seletor oferecia somente oito datas; não havia configuração por salão.
- **Decisão:** Persistir data-calendário inclusiva por tenant, iniciar em hoje local +30 dias e permitir ajuste por ADMIN/PROFESSIONAL até hoje local +90 dias. A API valida slots e novas reservas públicas. A equipe pode consultar e agendar fora da janela pública, inclusive para seis meses ou mais; nesta versão não existe horizonte máximo adicional para fluxo assistido. Reduzir a data não apaga nem cancela reservas existentes.
- **Mudanças:** Schema `tenants.public_booking_until`, migration versionada `0004_public_booking_until.sql`, provisionamento local, endpoint autenticado de atualização, endpoint de slots assistidos, validações públicas em consulta/criação, aba Agenda nas configurações, paginação pública de oito datas, testes e documentação. Atualizado também o teste legado que ainda impunha 30 dias ao fluxo assistido.
- **Validação:** `npm test`: 11 arquivos/80 testes aprovados; `npm run test:e2e`: 3 cenários aprovados, incluindo paginação, limite público, exceção assistida e Console Superadmin; `npm run lint`: 0 erros e 2 avisos preexistentes de Fast Refresh; `npm run build`: aprovado (aviso de bundle frontend acima de 500 kB); `npx drizzle-kit check`, Prettier nos arquivos alterados e `git diff --check` aprovados. Migration aplicada somente em `studiofy_e2e`.
- **Auditoria:** Revisão independente confirmou isolamento, uso de RLS, serialização de atualização/criação, timezone e migration. A recomendação original aceita não definiu teto de dias para o fluxo assistido; seis meses era o cenário que a janela pública deveria deixar de expor. Mantido o comportamento aprovado, documentado como sem máximo interno nesta versão.
- **Pendências:** Aplicar manualmente as migrations pendentes `0003` e `0004` no banco real após backup, seguindo [guia de migration manual](./MIGRATION_GUIDE_SUPERADMIN.md); nenhuma operação foi feita em produção.

## 2026-11-05 — Conferência dos módulos e da migration Superadmin

- **Status:** Bloqueado; migration online não concluída por falta de permissão.
- **Pedido:** Conferir a implementação documentada, sincronizar os módulos desta máquina e orientar a aplicação da migration no banco online.
- **Contexto:** A Console Superadmin está implementada, mas a migration foi validada apenas em `studiofy_e2e`; a produção continua pendente.
- **Decisão:** Sincronizar dependências pelo lockfile do backend. Para o banco real, seguir `docs/MIGRATION_GUIDE_SUPERADMIN.md` e usar `db:rls`, não `db:migrate`, que também gera migrations.
- **Mudanças:** Executado `npm ci --prefix backend`; identificada divergência em `docs/DATABASE_MODEL.md`, que ainda não descreve `platform_admins`, `platform_audit_logs` nem o lifecycle do tenant. A tentativa autorizada de `npm run db:rls --prefix backend` não concluiu: PostgreSQL retornou `42501 permission denied for database neondb`.
- **Validação:** `npm ls --depth=0 --prefix backend` e `npm run typecheck --prefix backend` aprovados. Não foi possível completar a migration nem reaplicar RLS/constraints; não foi feita alteração de permissões. O `npm ci` reportou 23 vulnerabilidades de dependências (15 moderadas, 6 altas e 2 críticas), sem correção automática.
- **Pendências:** Configurar `MIGRATION_DATABASE_URL` com credencial que tenha acesso e privilégios de migration no banco de desenvolvimento e repetir o comando; atualizar o modelo de banco para refletir o schema Superadmin.

## 2026-11-05 — Guia manual para migration em produção

- **Status:** Concluído; nenhuma ação executada no banco real.
- **Pedido:** Deixar a migration versionada e documentar como o proprietário poderá aplicá-la manualmente ao banco online.
- **Decisão:** A migration foi testada somente em `studiofy_e2e`; produção permanece intocada. O manual orienta backup, conferência do journal, uso separado de URL de migração e role da aplicação, grants mínimos, verificação pós-aplicação, bootstrap seguro do superadmin e rollback preservando o schema/auditoria.
- **Mudanças:** Criado `docs/MIGRATION_GUIDE_SUPERADMIN.md`; o guia aponta para `backend/drizzle/0003_familiar_shockwave.sql` e recomenda `npm run db:rls --prefix backend`, sem geração automática de novas migrations.
- **Validação:** Comando e ordem de execução conferidos em `backend/src/db/migrate.ts`; exemplos usam consultas de inspeção e não incluem credenciais. Nenhuma conexão ou comando foi direcionado ao banco de produção.
- **Pendências:** O proprietário aplicará a migration no banco real após backup e revisão do guia.

## 2026-11-05 — Conclusão: Console Superadmin (Fase 9)

- **Status:** Concluído e validado localmente.
- **Pedido:** Implementar diretamente em `main` a primeira versão da Console da Plataforma para listar salões, consultar métricas, editar campos permitidos, pausar/reativar e arquivar/restaurar contas.
- **Decisões:** Identidade `platform_admins` separada de usuários de salão, sem cadastro público; JWT, segredo, issuer e audience próprios; métricas sem PII calculadas por tenant com `withTenant`; grupos de 1–4 suprimidos; auditoria append-only para operações administrativas; arquivamento reversível sem expurgo automático. MFA e hardening adicional de sessão ficam pendentes.
- **Mudanças:** Migration `0003_familiar_shockwave.sql`, estados `ACTIVE`/`PAUSED`/`ARCHIVED`, rotas/controller/middleware de plataforma e bloqueios de tenant inativo; interface superadmin em sessão separada; comando privado `platform-admin:create`; trigger que impede UPDATE/DELETE no audit log; API spec, segurança, roadmap e testes atualizados.
- **Validação:** Migration aplicada somente em `studiofy_e2e`; role de teste sem `SUPERUSER`/`BYPASSRLS`. `npm test`: 10 arquivos/73 testes aprovados. `npm run test:e2e`: 2 cenários aprovados. Typechecks, lint (0 erros; 2 avisos preexistentes de Fast Refresh), build backend/frontend, Prettier e `git diff --check` aprovados. Build frontend mantém o aviso existente de bundle acima de 500 kB.
- **Segurança/produção:** Nenhuma migration executada em produção. A estratégia atual usa `sessionStorage`; revisar XSS, MFA e configuração de segredos fortes antes de ampliar o acesso. Exclusão permanente continua fora do escopo e sem endpoint.
- **Publicação:** Entrega validada para publicação diretamente em `main`, sem PR, conforme orientação do proprietário.
- **Pendências:** Definir MFA e armazenamento de token mais resistente a XSS; avaliar filtro temporal da lista; planejar eventual exclusão manual apenas com política de retenção e salvaguardas. A janela progressiva de liberação de agenda segue item separado no roadmap.

## 2026-11-05 — Implementar Console Superadmin

- **Status:** Em andamento
- **Pedido:** Implementar a primeira versão da página superadmin, com login de plataforma separado, listagem e estatísticas agregadas, edição permitida, pausa/reativação e arquivamento/restauração.
- **Contexto:** O proprietário autorizou schema e implementação após definirmos o escopo; o painel precisa atravessar tenants sem reutilizar identidade de salão nem contornar RLS.
- **Decisão:** Criar identidade de plataforma sem cadastro público, lifecycle explícito do tenant e auditoria; métricas serão calculadas por tenant usando o contexto RLS. Exclusão permanente fica fora; MFA pode ser endurecimento posterior. Nenhuma migration será executada em produção.
- **Mudanças:** Planejadas em schema/migration/RLS, API, frontend, testes e documentação de produto/segurança.
- **Validação:** Pendente.
- **Pendências:** Implementar, auditar, validar em banco local descartável e publicar diretamente em `main`, sem PR.

## 2026-11-05 — Publicação do mapa da Console da Plataforma

- **Status:** Concluído
- **Contexto:** Confirmação de publicação da atualização documental sobre a console superadmin e a liberação progressiva da agenda.
- **Publicação:** Commit `4b8aeaa` enviado diretamente para `main`, sem PR; o GitHub Actions CI terminou com sucesso (run `42012638071`).
- **Validação:** Prettier e `git diff --check` aprovados; nenhuma alteração de código ou execução de testes de aplicação nesta atualização documental.
- **Pendências:** A implementação da console e a especificação da janela de liberação da agenda permanecem conforme os itens abertos do roadmap.

## 2026-11-05 — Conclusão: mapa da Console e da liberação de agenda

- **Status:** Concluído
- **Pedido:** Registrar a futura página superadmin e, como item separado para detalhar depois, a abertura progressiva da agenda pública até uma data escolhida pelo salão.
- **Contexto:** O proprietário precisa gerir salões de forma distinta dos admins de tenant; a equipe também quer liberar datas futuras gradualmente sem expor toda a agenda de uma vez.
- **Decisão:** Planejar a Console após o piloto inicial, com identidade separada, dados analíticos agregados, pausa de login e novos pedidos sem apagar reservas existentes, arquivamento reversível e sem expurgo automático. Exclusão permanente fica manual, em etapa futura e com salvaguardas. A agenda permanece como está até especificarmos data padrão, limite máximo, papéis autorizados e comportamento ao reduzir a janela.
- **Mudanças:** `docs/ROADMAP.md` recebeu a Fase 9 e o refinamento da agenda; `docs/visao_do_produto.md` descreve o proprietário da plataforma; `docs/SECURITY_AND_PRIVACY.md` registra fronteira cross-tenant, minimização e decisões pendentes.
- **Validação:** Leitura do código confirmou limite atual de 30 dias no backend e seletor público com 8 datas consecutivas; Prettier e `git diff --check` aprovados. Nenhum código foi implementado nem testes de aplicação executados nesta tarefa documental.
- **Publicação:** Atualização documental será publicada diretamente em `main`, sem PR, conforme orientação do usuário.
- **Pendências:** Implementar a console só após definir identidade, acesso privilegiado, auditoria e retenção; especificar depois os parâmetros da liberação progressiva da agenda.

## 2026-11-05 — Planejar Console da Plataforma

- **Status:** Em andamento
- **Pedido:** Mapear no roadmap uma console restrita do proprietário da plataforma para listar salões, acompanhar estatísticas, pausar/reativar, editar e arquivar; manter a exclusão permanente manual e não automática.
- **Contexto:** A operação multi-tenant precisa de ferramentas próprias do dono da aplicação, distintas do painel ADMIN de cada salão, sem perder o histórico arquivado usado em análises.
- **Decisão:** Tratar como fase separada após o piloto inicial; usar arquivamento reversível sem expurgo automático e planejar a exclusão manual explícita em uma etapa posterior. Registrar limites de acesso, privacidade e auditoria ainda a decidir.
- **Mudanças:** Planejadas em `docs/ROADMAP.md`, `docs/visao_do_produto.md`, `docs/SECURITY_AND_PRIVACY.md` e este worklog.
- **Validação:** Pendente.
- **Pendências:** Incorporar os limites aprovados, revisar formatação e concluir o registro.

## 2026-11-05 — Conclusão: cadastro rápido e agendamento assistido

- **Status:** Concluído
- **Pedido:** Implementar diretamente na main o cadastro rápido de cliente e agendamento assistido por ADMIN/PROFESSIONAL, criando o horário como `CONFIRMADO`.
- **Contexto:** A equipe precisava registrar clientes atendidos por telefone ou presencialmente sem perder o histórico nem ocupar o slot manualmente fora do sistema.
- **Decisão:** Reutilizar cliente existente ou criar cliente novo na mesma operação; profissionais são associados a si mesmos e admins podem escolher profissional ativo do tenant. O banco continua protegendo conflitos sob concorrência; a exceção exata do trigger é mapeada para `409 SLOT_UNAVAILABLE`. Sem alteração de schema.
- **Mudanças:** Endpoint e testes de backend; modal mobile-first e integração na agenda; E2E de cliente existente; contrato, roadmap, testes, CI, visão do produto e instruções atualizados.
- **Validação:** `npm test`: 9 arquivos/65 testes e typechecks aprovados; `npm run test:e2e`: typecheck e 1 cenário aprovados; `npm run lint`: 0 erros e 2 avisos Fast Refresh em `AuthContext.tsx` e `BookingContext.tsx` não alterados; builds de backend e frontend de produção aprovados; Prettier dos novos arquivos/docs/E2E e `git diff --check` aprovados.
- **Publicação:** Commit `0d1e222` publicado diretamente em `main`, sem PR. GitHub Actions CI da implementação concluiu com sucesso (run `42007407817`).
- **Pendências:** Nenhuma para esta entrega; expiração automática, validação mobile e revisão operacional continuam no roadmap.

## 2026-11-05 — Cadastro rápido e agendamento assistido

- **Status:** Em andamento
- **Pedido:** Implementar diretamente na main o cadastro rápido de cliente e agendamento assistido por ADMIN/PROFESSIONAL, criando o horário como `CONFIRMADO`.
- **Contexto:** O sistema lista clientes e recebe agendamentos públicos, mas não permite à equipe registrar um agendamento feito por telefone/presencialmente.
- **Decisão:** Adicionar criação autenticada usando cliente existente ou dados de cliente novo, slot disponível do tenant, serviço ativo, validação de conflitos e status `CONFIRMADO`; profissionais são associados a si e admins podem escolher a profissional. Sem mudança de schema.
- **Mudanças:** Planejadas em backend, frontend, testes, `docs/API_SPECIFICATION.md`, `docs/ROADMAP.md`, `docs/TESTING.md`, `docs/visao_do_produto.md` e este worklog.
- **Validação:** Pendente.
- **Pendências:** Implementar, auditar, validar e publicar o commit diretamente em `main`, sem PR, conforme solicitado.

## 2026-11-05 — Autorizar profissionais a atualizar status da agenda

- **Status:** Concluído
- **Pedido:** Resolver a divergência entre a promessa de permissões dos profissionais e a autorização da API.
- **Contexto:** Visão do produto e segurança permitem que PROFESSIONAL opere solicitações; a rota de status hoje aceita somente ADMIN e a especificação diz que o profissional é somente leitura.
- **Decisão:** Permitir ADMIN e PROFESSIONAL apenas na rota de transição de status; o controller continua validando tenant e máquina de estados. Escritas de serviços, equipe e configurações permanecem exclusivas do ADMIN. Forma de entrega: commit direto em `main`, sem PR, conforme solicitado.
- **Mudanças:** `backend/src/routes/admin.routes.ts`; `backend/src/modules/appointments/useCases/phase4Step3.spec.ts`; `docs/API_SPECIFICATION.md`; `docs/visao_do_produto.md`; `docs/TESTING.md`; `docs/ROADMAP.md`; `docs/WORKLOG.md`.
- **Validação:** Teste de integração de agendamentos 11/11; `npm test` 8 arquivos/54 testes; `npm run test:e2e` typecheck + 1 cenário; `npm run lint` sem erros (2 warnings preexistentes); `npm run build` aprovado (warning preexistente de chunk Vite acima de 500 kB); Prettier e `git diff --check` aprovados.
- **Pendências:** Nenhuma para a autorização de status; testar a rotina/endpoint de expiração continua no roadmap.

## Regras

1. **Toda tarefa gera uma entrada**, inclusive correções pequenas, refactors e docs.
2. **Nunca apague ou reescreva entradas antigas.** Se uma decisão mudou, crie uma nova
   entrada referenciando a anterior.
3. **Mais recente primeiro:** insira a nova entrada logo abaixo deste cabeçalho.
4. Ao iniciar uma tarefa, crie a entrada com `Status: Em andamento`. Ao concluir,
   preencha decisão, mudanças, validação e pendências e mude para `Concluído`.
5. Seja específico: cite arquivos, comandos e resultados.
6. Não inclua segredos, tokens, credenciais ou dados reais de clientes.
7. Decisões de arquitetura também devem ser refletidas no documento da área
   (`ARCHITECTURE.md`, `DATABASE_MODEL.md` etc.) e no `ROADMAP.md` quando aplicável.

## Modelo de entrada

```markdown
## AAAA-MM-DD — Título curto

- **Status:** Em andamento | Concluído | Bloqueado
- **Pedido:** o que foi solicitado, em uma frase.
- **Contexto:** por que a tarefa existe e o que motivou.
- **Decisão:** o que foi decidido e por quê (inclua alternativas descartadas).
- **Mudanças:** arquivos e áreas alterados.
- **Validação:** comandos executados e resultado.
- **Pendências:** o que ficou em aberto ou "nenhuma".
```

---

## 2026-11-05 — E2E do fluxo principal de agendamento

- **Status:** Concluído
- **Pedido:** Implementar o teste E2E do fluxo principal e integrá-lo à CI existente.
- **Contexto:** Os testes Vitest já cobriam regras do backend, mas ainda faltava validar a jornada visível de um cliente até a confirmação pelo estabelecimento.
- **Decisão:** Usar Playwright/Chromium. A fixture cria tenant, credenciais, serviço e expediente pelas APIs reais; o navegador executa as telas pública e administrativa. O setup bloqueia bancos remotos ou fora de `_test`/`_e2e`, usa slug aleatório e portas separadas.
- **Mudanças:** `.github/workflows/ci.yml`; dependência e scripts na raiz (`package.json` e `package-lock.json`); `playwright.config.ts`; `tsconfig.e2e.json`; `e2e/booking-flow.spec.ts`; `.gitignore`; `AGENTS.md`; `docs/CI.md`; `docs/TESTING.md`; `docs/ROADMAP.md`; `docs/WORKLOG.md`.
- **Validação:** Em PostgreSQL local dedicado `studiofy_e2e`, `npm run test:e2e` passou (typecheck e 1 cenário); `npm test` passou (8 arquivos/52 testes); Prettier e `git diff --check` passaram; lint sem erros (2 warnings preexistentes); build aprovado (warning preexistente de bundle Vite acima de 500 kB).
- **Pendências:** A execução remota do GitHub Actions será verificada após abrir a PR nova; cobertura de estados de erro/carregamento, mobile e smoke test de produção segue no roadmap.

## 2026-11-05 — CI do GitHub Actions para pull requests

- **Status:** Concluído
- **Pedido:** Criar um workflow do GitHub Actions, documentar o funcionamento, testar, commitar e abrir um PR para revisão.
- **Contexto:** O repositório não tinha CI, e `npm test` na raiz fazia apenas typecheck em vez de executar a suíte Vitest.
- **Decisão:** Executar CI em PRs para `main` e pushes para `main`, com PostgreSQL 16 descartável. Migrations usam conexão administrativa e os testes usam role separada, sem `SUPERUSER`, `BYPASSRLS` ou herança de privilégios. O workflow usa `db:rls` para não gerar migrations no checkout.
- **Mudanças:** `.github/workflows/ci.yml`; `package.json` (`typecheck` separado e `test` incluindo Vitest); `AGENTS.md`; `docs/CI.md`; `docs/TESTING.md`; `docs/ROADMAP.md`; `docs/readme.md`; `readme.md`; `docs/WORKLOG.md`.
- **Validação:** Em PostgreSQL 16 local, `npm run db:rls --prefix backend` aplicado; `npm test` aprovado (8 arquivos, 52 testes); `npm run lint` aprovado sem erros (2 warnings já existentes no frontend); `npm run build` aprovado (aviso preexistente de chunk Vite acima de 500 kB); `git diff --check` aprovado.
- **Pendências:** Revisão e aceite do PR pelo usuário. A CI não altera regras de proteção da branch; o administrador pode marcar o check como obrigatório após revisar.

## 2026-10-24 — Fase 6: consulta de clientes do tenant

- **Status:** Concluído
- **Pedido:** Concluir a Fase 6 com a consulta de clientes vinculados ao tenant.
- **Contexto:** Último item pendente da Fase 6; a consulta precisa listar contatos sem vazar dados de outros tenants.
- **Decisão:** `GET /admin/customers` (ADMIN/PROFESSIONAL) com deduplicação por telefone via `selectDistinctOn` e busca opcional por nome/telefone; tela "Clientes" no painel com TanStack Query.
- **Mudanças:** `backend/src/modules/customers/useCases/listCustomers/ListCustomersController.ts` (novo); `backend/src/modules/customers/useCases/listCustomers/listCustomers.spec.ts` (novo); `backend/src/routes/admin.routes.ts`; `frontend/src/services/customers.ts` (novo); `frontend/src/pages/admin/CustomersPage.tsx` (novo); `frontend/src/types/index.ts`; `frontend/src/App.tsx`; `frontend/src/layouts/AdminLayout.tsx`; `docs/API_SPECIFICATION.md`; `docs/ROADMAP.md`; `docs/WORKLOG.md`.
- **Validação:** `npm run typecheck` (backend + frontend): ok; `npm run lint`: 0 erros (2 warnings pré-existentes); `npm run build --prefix frontend`: ok; `npm run test --prefix backend -- src/modules/customers/useCases/listCustomers/listCustomers.spec.ts`: 6/6 passando.
- **Auditoria:** bloqueada por infraestrutura — `sessions_spawn` rejeita todos os modelos deepseek com `Unknown model` (falta entrada em `models.providers["deepseek"].models[]`). Revisão feita pelo orquestrador + validação automatizada (typecheck, lint, build e 6/6 testes).
- **Pendências:** habilitar um modelo utilizável por subagentes e executar a auditoria cruzada. Config do Gateway: a tentativa de habilitar subagentes removeu o binding `agentRuntime` de `deepseek/deepseek-v4-pro`; revalidar em nova conversa.

## 2026-10-24 — Fase 6: filtros da agenda e edição de serviços

- **Status:** Concluído
- **Pedido:** Seguir a recomendação do orquestrador e implementar os itens pendentes da Fase 6: filtros por data e profissional na agenda e edição/ativação de serviços.
- **Contexto:** A Fase 6 está parcial; login, agenda com filtro de status, transições, WhatsApp, configurações e equipe já existem. Faltam controles operacionais básicos do painel.
- **Decisão:** Sem mudança de schema (as colunas `appointments.professional_id` e `services.active` já existem). Backend: estender `GET /admin/appointments` com `professionalId` e nome do profissional; criar `PATCH /admin/services/:id` (ADMIN). Frontend: filtros de data/profissional na agenda e edição/ativação no catálogo de serviços.
- **Mudanças:** `backend/src/modules/appointments/useCases/listAppointments/ListAppointmentsController.ts` (filtro `professionalId` + join do profissional); `backend/src/modules/services/useCases/updateService/UpdateServiceController.ts` (novo); `backend/src/modules/services/useCases/updateService/updateService.spec.ts` (novo); `backend/src/routes/admin.routes.ts` (`PATCH /admin/services/:id`); `frontend/src/types/index.ts`; `frontend/src/services/appointments.ts`; `frontend/src/services/tenantServices.ts`; `frontend/src/utils/timezone.ts`; `frontend/src/pages/admin/AppointmentsPage.tsx`; `frontend/src/pages/admin/ServicesManagementPage.tsx`; `docs/API_SPECIFICATION.md`; `docs/ROADMAP.md`; `docs/WORKLOG.md`.
- **Validação:** `npm test` (typecheck backend + frontend): ok; `npm run lint`: 0 erros (2 warnings pré-existentes em contexts); `npm run build --prefix frontend`: ok; `npm run test --prefix backend -- src/modules/services/useCases/updateService/updateService.spec.ts`: 5/5 testes passando.
- **Pendências:** Falta o último item da Fase 6 (consulta de clientes do tenant). Teste E2E/mobile segue pendente (Fases 5/7). Nenhum commit/push realizado.

## 2026-10-24 — Orquestração no OpenClaw e triagem do estado

- **Status:** Concluído
- **Pedido:** Revisar a configuração de agentes do projeto e ajustá-la para que o agente principal do OpenClaw assuma o papel de orquestrador antes de retomar o desenvolvimento.
- **Contexto:** A configuração de agentes foi criada para o Cline (`.clinerules/` e `.cline/skills/`). O desenvolvimento passará a ser conduzido pelo OpenClaw, que precisa de instrução explícita de que o agente `main` é o orquestrador e de que as skills/subagentes do Cline são substituídos por ferramentas nativas do OpenClaw.
- **Decisão:** Registrar em `AGENTS.md` (§6) e em `.agents/README.md` que, em sessões do OpenClaw, o agente `main` assume `.agents/orchestrator.md` e usa subagentes/ferramentas nativas no lugar das skills do Cline. A precedência documentada permanece inalterada; só muda o executor.
- **Mudanças:** `AGENTS.md` (nova subseção "Orquestração no OpenClaw"); `.agents/README.md` (nova linha na tabela de camadas); `docs/WORKLOG.md`.
- **Validação:** Revisão documental; sem alteração de código. Configuração do Cline mantida intacta.
- **Pendências:** Retomar o desenvolvimento pela próxima fatia pendente do roadmap, com confirmação de escopo.

## 2026-10-18 — Onboarding de novos estabelecimentos e login local de teste

- **Status:** Concluído
- **Pedido:** Esclarecer como novos estabelecimentos e profissionais/admins se cadastram
  e criar um login novo para testar as funcionalidades.
- **Contexto:** O admin de seed (`admin@studiofy.local`) ainda usa hash placeholder e não
  permite login; era necessário um acesso funcional para validar a Fase 6.1 e o fluxo
  público.
- **Decisão:** O onboarding fica definido em três camadas: (1) novo estabelecimento +
  primeiro `ADMIN` via `POST /api/v1/public/tenants/provision` (tela `/novo-negocio`),
  com slug único e JWT inicial; (2) profissionais e admins adicionais **não têm
  autocadastro** — são criados pelo `ADMIN` em `POST /api/v1/admin/team` (tela
  `/admin/equipe`) e entram por `/admin/login` com slug + e-mail + senha; (3) cliente
  final do salão não cria conta, apenas informa nome e telefone no fluxo público e o
  backend reutiliza/cria o registro em `customers`. O login exige o slug porque o e-mail
  é único por tenant (`uk_users_tenant_email`). Não há convite por e-mail/WhatsApp nem
  recuperação de senha nesta fase.
- **Mudanças:** `docs/API_SPECIFICATION.md` (payload de provisionamento, exemplos de
  telefone do cliente em 10–11 dígitos e nota sobre o prefixo 55 no link do WhatsApp);
  `docs/WORKLOG.md`. Nenhuma alteração de código nesta tarefa; o tenant local de teste
  foi criado via endpoint real e recebeu um serviço, horário de funcionamento e
  agendamento de exemplo.
- **Validação:** `POST /api/v1/public/tenants/provision` 201; login do admin e do
  profissional 200; `GET /api/v1/admin/team` 200 para ambos e `POST` 403 para
  `PROFESSIONAL`; `GET /api/v1/public/tenants/:slug`, `/services` e `/slots` 200;
  `POST /api/v1/public/tenants/:slug/appointments` 201 (com telefone de 11 dígitos).
  Frontend Vite em `http://localhost:5173` e proxy `/api` para `http://localhost:3333`
  validados. `prettier --check docs/API_SPECIFICATION.md` OK.
- **Pendências:** Corrigir o hash placeholder do seed e torná-lo idempotente; implementar
  convite/recuperação de senha; decidir se o telefone do tenant será normalizado para
  10–11 dígitos no backend (hoje o formulário envia 11, mas a API aceita qualquer string
  com 10+ dígitos).

---

## 2026-10-18 — Fase 6.1: Gestão de equipe (API + tela)

- **Status:** Concluído
- **Pedido:** Implementar a gestão de profissionais no painel administrativo.
- **Contexto:** A tela `TeamManagementPage` era um placeholder e o backend não tinha
  rotas de membros. A fatia foi escolhida na triagem do roadmap.
- **Decisão:** Criar o módulo `team` no backend com `GET`, `POST` e `PATCH`
  `/api/v1/admin/team`, usando `withTenant`, `AuthProvider.hashPassword` e retornando
  apenas dados públicos (sem `passwordHash`). A tela passou a listar, cadastrar, editar,
  ativar e desativar membros; `PROFESSIONAL` tem acesso somente leitura. Foi adicionado
  o middleware `ensureActiveUser` para invalidar tokens de usuários desativados.
  Alternativa descartada: convite por WhatsApp nesta fatia (fica no backlog pós-MVP).
- **Mudanças:** `backend/src/modules/team/` (controllers e teste),
  `backend/src/shared/middlewares/ensureActiveUser.ts`, `backend/src/routes/admin.routes.ts`,
  `frontend/src/pages/admin/TeamManagementPage.tsx`, `frontend/src/services/team.ts`,
  `frontend/src/components/ui/Select.tsx`, `frontend/src/types/index.ts`,
  `docs/API_SPECIFICATION.md`, `docs/ROADMAP.md`, `docs/TESTING.md`,
  `docs/FRONTEND_ARCHITECTURE.md`, `backend/readme.md`, `docs/WORKLOG.md`.
- **Validação:** `npm run typecheck --prefix backend` e `--prefix frontend` OK;
  `npm test --prefix backend` (6 arquivos, 41 testes); `npm run lint` (0 erros, 2
  warnings pré-existentes); `npm run build --prefix frontend` OK; `prettier --check`
  nos arquivos novos e na documentação. `types/index.ts` e `admin.routes.ts` mantiveram
  o estilo original de 4 espaços para evitar diff de formatação.
- **Pendências:** Convite de profissionais via WhatsApp (backlog), filtros por data e
  profissional na agenda, CRUD completo de serviços, consulta de clientes e correção do
  seed (`admin@studiofy.local` ainda usa hash placeholder).

---

## 2026-10-18 — Triagem do roadmap e definição da próxima fatia

- **Status:** Concluído
- **Pedido:** Commitar a configuração de agentes e iniciar o fluxo do orquestrador de
  roadmap.
- **Contexto:** O roadmap pode estar desatualizado em relação ao código; a skill exige
  verificar o estado real antes de escolher a próxima tarefa. O commit `2ac28b7`
  registrou a configuração de agentes (22 arquivos).
- **Decisão:** O roadmap estava desatualizado. As Fases 4 e 5 estão implementadas; a
  Fase 6 está parcial (login, agenda, transições, WhatsApp e configurações prontos;
  faltam CRUD completo de serviços, equipe, filtros de data/profissional e consulta de
  clientes). Próxima fatia recomendada: **Fase 6.1 — Gestão de equipe** (backend +
  frontend), pois desbloqueia o filtro por profissional e o convite via WhatsApp.
  Alternativas de menor esforço: editar/ativar serviços e filtros de data na agenda.
- **Mudanças:** `docs/ROADMAP.md` (checkboxes sincronizados), `docs/TESTING.md`
  (contagem de testes), `docs/WORKLOG.md`.
- **Validação:** `npm test --prefix backend` (5 arquivos, 30 testes), `npm run lint`
  (0 erros, 2 warnings pré-existentes) e leitura do código de rotas/páginas.
- **Pendências:** Implementar a fatia escolhida da Fase 6; validação E2E/mobile e deploy
  continuam abertos.

---

## 2026-10-18 — Correção: disponibilidade de subagentes e Agent Teams

- **Status:** Concluído
- **Pedido:** Explicar como usar o Cline Desktop.
- **Contexto:** A documentação oficial foi consultada para responder com precisão.
- **Decisão:** Corrigir `.agents/README.md`: subagentes (`spawn_agent`) existem no CLI e
  no Desktop; Agent Teams (`/team`) existem no SDK, CLI e Kanban, mas não no Desktop.
  Rules (`AGENTS.md`, `.clinerules/`, `.cline/rules/`) e Skills (`.cline/skills/`)
  funcionam no VS Code, Desktop e CLI.
- **Mudanças:** `.agents/README.md`, `docs/WORKLOG.md`.
- **Validação:** Conferido em `docs.cline.bot` (Cline Desktop, Subagents, Agent Teams,
  Rules, Skills).
- **Pendências:** Nenhuma.

---

## 2026-10-18 — Registro obrigatório de pedidos e decisões

- **Status:** Concluído
- **Pedido:** Fazer o orquestrador documentar sempre tudo o que mexer, registrando a
  decisão tomada e o pedido recebido, para uso futuro como memória do projeto.
- **Contexto:** O usuário quer, no futuro, apenas dizer ao orquestrador o que deseja e
  deixar que ele distribua as tarefas, sem perder o histórico entre sessões.
- **Decisão:** Criar `docs/WORKLOG.md` como diário oficial, com entrada obrigatória no
  início e no fim de toda tarefa. A regra foi propagada para `AGENTS.md`,
  `.agents/orchestrator.md`, `.agents/docs.md`, `.agents/README.md`, `.clinerules/` e
  skills. Entradas são append-only e a mais recente fica no topo.
- **Mudanças:** `docs/WORKLOG.md` (novo), `AGENTS.md`, `.agents/orchestrator.md`,
  `.agents/docs.md`, `.agents/README.md`, `.clinerules/01-universal.md`,
  `.clinerules/docs.md`, `docs/readme.md` e as skills `roadmap-orchestrator`,
  `docs-writer`, `backend-dev`, `frontend-dev`, `database-dev` e `test-runner`.
- **Validação:** `npx prettier --check`, `npm test` e `npm run lint`.
- **Pendências:** Revisar e commitar a configuração de agentes.

---

## 2026-10-18 — Configuração inicial de agentes

- **Status:** Concluído
- **Pedido:** Criar `.agents` com um agente orquestrador que comanda os demais e
  explicar como funciona.
- **Contexto:** O projeto já tem roadmap, arquitetura e regras documentadas, mas não
  tinha nenhuma configuração de agentes.
- **Decisão:** Usar quatro camadas: `AGENTS.md` (constituição portátil), `.agents/`
  (papéis), `.clinerules/` (regras automáticas, com `paths:`) e `.cline/skills/`
  (especialistas sob demanda). Subagentes e Agent Teams são recursos de CLI/Desktop,
  não da extensão do VS Code.
- **Mudanças:** 20 arquivos em `AGENTS.md`, `.agents/`, `.clinerules/` e
  `.cline/skills/`.
- **Validação:** Prettier OK; `npm test` OK; `npm run lint` OK (2 warnings
  pré-existentes em `AuthContext.tsx` e `BookingContext.tsx`).
- **Pendências:** Commitar quando aprovado.
