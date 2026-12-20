# Roadmap de Desenvolvimento do MVP - StudioFy

Este roadmap organiza o trabalho por dependencias e por entregas verificaveis. O MVP
deve permitir que um cliente solicite um horario e que o estabelecimento confirme,
recuse, conclua ou cancele o agendamento com seguranca entre tenants.

## Visao geral

```text
Decisoes do MVP
  |
  v
Fundacao e banco
  |
  v
Backend base e seguranca
  |
  v
Primeiro fluxo completo (API + cliente)
  |
  v
Painel administrativo
  |
  v
Testes, endurecimento e deploy
  |
  v
Console da Plataforma (apos piloto controlado)
```

## FASE 0: Escopo e regras do MVP

> **Objetivo:** eliminar ambiguidades antes de implementar o calculo de horarios.
>
> **Revisao 2026-12-16:** o cliente passou a escolher o profissional no agendamento
> publico e o conflito passou a ser por profissional. As linhas de escopo abaixo
> foram atualizadas para refletir a decisao vigente; o restante do roadmap mantem
> o registro das decisoes historicas.

- [x] Confirmar o escopo: um tenant por operacao, com servicos, horarios gerais e agenda por profissional.
- [x] Definir que o cliente escolhe o profissional ativo no agendamento publico; pedidos sem profissional ficam para o ADMIN distribuir.
- [x] Definir que profissionais acessam a area autenticada para visualizar a propria agenda e confirmar ou recusar solicitacoes atribuidas a eles.
- [x] Definir o fuso horario do tenant como IANA, com padrao inicial `America/Sao_Paulo`.
- [x] Definir o armazenamento de agendamentos em UTC usando `TIMESTAMPTZ`; a API converte pelo timezone do tenant e o frontend exibe o horario local.
- [x] Definir o intervalo base dos slots como 30 minutos.
- [x] Definir que a duracao real do servico ocupa o intervalo completo, mesmo quando nao e multipla de 30 minutos.
- [x] Definir antecedencia minima de 2 horas, abertura publica padrao de 30 dias (configuravel ate 90 dias) e inicio baseado em `open_time`.
- [x] Definir que uma solicitacao `PENDENTE` bloqueia o horario.
- [x] Definir expiracao automatica do `PENDENTE` em 12 horas ou 1 hora antes do inicio, o que ocorrer primeiro, transicionando para `CANCELADO`.
- [x] Definir que o MVP usa os horarios globais de funcionamento; a disponibilidade considera a agenda de cada profissional.
- [x] Definir que nao havera reagendamento pelo sistema no MVP.
- [x] Definir que o cliente solicita cancelamento pelo WhatsApp; profissional ou admin pode cancelar pelo painel a qualquer momento.
- [x] Registrar os criterios de aceite do fluxo principal e das transicoes de status abaixo.

### Decisoes consolidadas

- O tenant possui uma agenda por profissional. O cliente escolhe um profissional ativo durante o agendamento publico; pedidos sem profissional ficam para o ADMIN distribuir.
- O slot inicial avancara em blocos de 30 minutos, mas o conflito sera calculado por sobreposicao entre `start_time` e `end_time`.
- A disponibilidade publica considera `schedule_configs`, agendamentos `PENDENTE` e `CONFIRMADO` do profissional escolhido (e os sem profissional), antecedencia minima e a janela inclusiva configurada por tenant; ADMIN/PROFESSIONAL podem agendar assistidamente fora dela.

## FASE 1: Fundacao do projeto

> **Objetivo:** transformar a estrutura existente em um ambiente reproduzivel de desenvolvimento.

### 1.1. Base existente

- [x] Criar as pastas `frontend`, `backend`, `database` e `docs`.
- [x] Criar a documentacao inicial de produto, arquitetura e READMEs.
- [x] Definir a stack inicial: React, Node.js, TypeScript, PostgreSQL, JWT e Zod.

### 1.2. Configuracao tecnica

- [x] Escolher definitivamente o Drizzle ORM.
- [x] Inicializar os projetos do backend e frontend com scripts executaveis.
- [x] Adicionar `.gitignore`, `.env.example` e validacao das variaveis de ambiente.
- [x] Configurar formatacao, lint e verificacao de tipos.
- [x] Criar seed local com um tenant, um administrador, servicos e horarios.
- [x] Definir os comandos oficiais de instalar, migrar, popular, testar e iniciar o projeto.

> A instalacao das dependencias e a execucao dos checks ficam pendentes de uma
> execucao local de `npm install` no backend e no frontend.

## FASE 2: Banco de dados e isolamento multi-tenant

> **Objetivo:** criar uma base consistente para as regras de negocio e impedir vazamento entre tenants.

> **Status:** concluida. Schema, migration, RLS, constraints, trigger de conflito e testes de seguranca foram executados com a role da aplicacao.

- [x] Criar as tabelas `tenants`, `users`, `services`, `customers`, `schedule_configs` e `appointments`.
- [x] Adicionar timestamps, status, flags de ativacao, indices e constraints necessarios.
- [x] Adicionar `tenants.timezone` com valor padrao `America/Sao_Paulo` e `appointments.expires_at` em UTC.
- [x] Garantir que cliente, servico e profissional de um agendamento pertencem ao mesmo tenant.
- [x] Definir as chaves estrangeiras e o comportamento de exclusao dos registros.
- [x] Criar migration inicial e um processo repetivel para aplica-la.
- [x] Configurar RLS e o contexto de tenant usado pelas conexoes do backend.
- [x] Testar leitura e escrita de um tenant tentando acessar dados de outro.
- [x] Implementar a estrategia para impedir sobreposicoes entre agendamentos `PENDENTE` e `CONFIRMADO`.
- [x] Confirmar que a role da aplicacao nao possui `SUPERUSER` nem `BYPASSRLS`.
- [x] Testar duas insercoes concorrentes e confirmar que somente uma e aceita.

## FASE 3: Backend base e seguranca

> **Objetivo:** disponibilizar uma API consistente, autenticada e validada.

> **Status:** concluida para o escopo atual. A cobertura automatizada esta descrita
> em [TESTING.md](./TESTING.md); testes especificos de agendamento e RLS continuam
> nas fases correspondentes.

- [x] Configurar Express, TypeScript, Zod, CORS e tratamento global de erros.
- [x] Implementar hash seguro de senhas e endpoint de login com JWT de expiracao curta.
- [x] Integrar `ensureAuthenticated`, contexto de tenant na requisicao e autorizacao por papel no fluxo autenticado atual, com consultas protegidas executadas pelo contexto RLS do tenant.
- [x] Aplicar rate limiting e validacao de entrada na rota publica de provisionamento; as rotas publicas de agendamento serao cobertas na Fase 4.
- [x] Criar o fluxo de provisionamento do primeiro administrador de um tenant.
- [x] Definir contratos de resposta e erros da API.

## FASE 4: Primeiro fluxo completo de agendamento

> **Objetivo:** entregar uma fatia funcional de ponta a ponta antes de ampliar o painel.

> **Status:** concluida. A criacao atomica e garantida pela transacao da aplicacao e
> pelo trigger de conflito com advisory lock; coberta por teste de concorrencia.

### 4.1. API publica

- [x] Buscar dados publicos do tenant pelo slug.
- [x] Listar servicos ativos do tenant.
- [x] Consultar horarios disponiveis para uma data e um servico.
- [x] Validar nome, telefone, servico, data, horario, antecedencia minima e janela publica inclusiva configurada, com maximo de 90 dias.
- [x] Criar solicitacao publica com status inicial `PENDENTE`.
- [x] Fazer a criacao de forma atomica, rejeitando conflitos mesmo sob concorrencia (transacao + trigger com advisory lock; coberto por teste de concorrencia).
- [x] Bloquear sobreposicoes com agendamentos `PENDENTE` ou `CONFIRMADO`, considerando a duracao real do servico.
- [x] Criar rotina para expirar solicitacoes `PENDENTE` em 12 horas ou 1 hora antes do atendimento, o que ocorrer primeiro.

### 4.2. API autenticada minima

- [x] Listar a agenda por dia e semana, respeitando o papel do usuario.
- [x] Confirmar solicitacao: `PENDENTE` -> `CONFIRMADO`.
- [x] Rejeitar transicao invalida: `CONFIRMADO` -> `RECUSADO`.
- [x] Cancelar agendamento conforme a regra definida na Fase 0.
- [x] Permitir cancelamento pelo profissional ou administrador em qualquer status operacional permitido.
- [x] Concluir atendimento: `CONFIRMADO` -> `CONCLUIDO`.
- [x] Rejeitar transicoes de status invalidas na camada de dominio.

### 4.3. Criterios de aceite consolidados

- [x] Exibir somente servicos ativos, dias de funcionamento e horarios sem sobreposicao com `PENDENTE` ou `CONFIRMADO`.
- [x] Aceitar somente nome e telefone valido com DDD no formulario publico.
- [x] Criar novos pedidos com status `PENDENTE` e registrar `expires_at`.
- [x] Confirmar bloqueia o intervalo; transicoes invalidas sao rejeitadas.
- [x] Listar a agenda do tenant com dados do cliente, servico e link de WhatsApp.
- [x] Expirar `PENDENTE` libera o horario e altera o status para `CANCELADO`.
- [x] Concluir apenas registra o historico e nao altera disponibilidade futura.
- [x] Cancelar um agendamento libera o intervalo para novas solicitacoes.
- [x] Rejeitar qualquer transicao de status nao prevista na maquina de estados.

## FASE 5: Frontend publico

> **Objetivo:** permitir que o cliente complete o fluxo sem criar conta.

> **Status:** implementada no frontend; falta validacao E2E e em dispositivos moveis.

- [x] Inicializar Vite, React, TypeScript, Tailwind, TanStack Query e React Router.
- [x] Configurar tema do tenant por CSS Variables.
- [x] Exibir estabelecimento e servicos ativos.
- [x] Permitir selecionar data e horario realmente disponivel.
- [x] Converter horario local do tenant para UTC antes do envio e formatar respostas UTC no horario local do tenant.
- [x] Solicitar apenas nome e telefone.
- [x] Exibir sucesso, erro, horario indisponivel e solicitacao duplicada.
- [ ] Validar o fluxo em telas pequenas e em conexoes lentas (pendente de teste E2E/mobile).

## FASE 6: Painel administrativo

> **Objetivo:** dar ao estabelecimento as ferramentas necessarias para operar a agenda.

> **Status:** concluida. Login, agenda, transicoes, WhatsApp, configuracoes, gestao de
> equipe, consulta de clientes e agendamento assistido estao implementados.

- [x] Criar login e protecao das rotas privadas.
- [x] Exibir agenda com filtro por status.
- [x] Adicionar filtros por data e por profissional na agenda.
- [x] Implementar confirmar, recusar, cancelar e concluir.
- [x] Gerar link `wa.me` com mensagem de confirmacao.
- [x] Criar e listar servicos.
- [x] Editar servicos e ativar/desativar.
- [x] Criar gestao de profissionais, incluindo ativar e desativar (API `/admin/team` + tela de equipe; coberto por testes).
- [x] Criar configuracao do tenant e horarios de funcionamento.
- [x] Criar consulta de clientes vinculados ao tenant, sem expor dados de outros tenants.
- [x] Permitir que ADMIN/PROFESSIONAL selecione cliente existente ou cadastre rapidamente um cliente e crie um agendamento assistido ja `CONFIRMADO`.
- [x] Permitir que ADMIN/PROFESSIONAL configure a data inclusiva ate a qual o publico pode reservar; fluxo assistido nao usa esse limite.

## FASE 7: Testes e endurecimento

> **Objetivo:** validar comportamento, seguranca e operacao antes do deploy.

> **Status:** parcial. A suíte Vitest cobre permissões ADMIN/PROFESSIONAL,
> janela pública/assistida, conflitos concorrentes, expiração tenant-scoped e cron
> protegido; o Playwright cobre 3 cenários, incluindo abertura da agenda. Ainda faltam
> validação mobile e revisão operacional.

- [x] Testar transições válidas de status para ADMIN/PROFESSIONAL e rejeitar transições inválidas.
- [x] Testar a rotina/endpoint de expiração automática, com escopo ADMIN por tenant e varredura global autenticada por `CRON_SECRET`.
- [ ] Testar endpoints com sucesso, validacao, autorizacao e erro (parcial).
- [x] Testar dois pedidos concorrentes para o mesmo horario.
- [x] Testar RLS e isolamento em consultas, atualizacoes e exclusoes.
- [x] Testar o fluxo principal E2E: cliente solicita, administrador confirma e agenda para cliente existente pelo painel.
- [ ] Validar responsividade em dispositivos mobile reais ou emuladores.
- [ ] Revisar logs, mensagens de erro, CORS, rate limiting e segredos.
- [ ] Revisar acessibilidade basica, estados de carregamento e estados vazios.

## FASE 8: Deploy e operacao

> **Objetivo:** publicar uma versao reproduzivel e observavel do MVP.

- [ ] Criar banco de producao no Neon e aplicar migrations.
- [ ] Configurar variaveis de ambiente sem expor segredos no repositorio.
- [ ] Publicar o backend e configurar health check, logs e CORS.
- [ ] Publicar o frontend e configurar a URL da API.
- [x] Implementar workflow GitHub Actions que chama o endpoint interno de expiração a cada 15 minutos; o job fica desativado até configurar a habilitação.
- [ ] Após deploy, configurar `CRON_SECRET`, `STUDIOFY_API_URL`, `STUDIOFY_CRON_SECRET` e `STUDIOFY_EXPIRY_CRON_ENABLED=true`; executar smoke test do workflow.
- [ ] Configurar dominio, HTTPS e politica de origem permitida.
- [ ] Executar smoke test do fluxo principal em producao.
- [ ] Documentar rollback, backup e procedimento de restauracao.

## FASE 9: Console do proprietario da plataforma

> **Objetivo:** permitir que o proprietario da plataforma acompanhe e administre os saloes sem misturar essa autoridade com o ADMIN de um tenant.
>
> **Prioridade:** depois de um piloto inicial controlado; nao bloqueia a operacao com poucos saloes, mas e pre-requisito antes de abrir o cadastro para todos ou escalar.
>
> **Status:** primeira versão implementada e validada em `main`; migration aplicada somente ao banco local `studiofy_e2e`. MFA, hardening de sessão e filtro por data de cadastro permanecem pendentes. Nenhuma migration foi aplicada em produção.
>
> **Aplicação no banco real:** seguir o [guia de migration manual](./MIGRATION_GUIDE_SUPERADMIN.md); não foi executada nesta implementação.

### 9.1 Identidade e fronteira de seguranca

- [x] Usar identidade `platform_admins` separada de `ADMIN`/`PROFESSIONAL`, sem cadastro público e com provisionamento por comando operacional protegido.
- [x] Usar segredo JWT, issuer e audience separados; token de 15 minutos e revalidação do estado ativo em cada chamada protegida.
- [ ] Implementar MFA e migrar o token do `sessionStorage` para uma estratégia resistente a XSS antes de ampliar acesso em produção.
- [x] Manter operações cross-tenant server-side e auditáveis; calcular métricas por `withTenant` sem conceder `BYPASSRLS` à role normal.
- [x] Testar que JWTs de salão não acessam a console e que dados de métricas ficam sob RLS, sem PII.

### 9.2 Visao e operacao dos saloes

- [x] Listar, pesquisar por nome/slug e filtrar por status; exibir data de cadastro. Filtro por período não entrou na primeira versão.
- [x] Exibir métricas agregadas sem nomes, telefones ou linhas de agendamento; suprimir contagens de 1 a 4.
- [x] Pausar e reativar; bloquear novos logins, sessões existentes e consultas/criações públicas, preservando dados e agendamentos.
- [x] Editar somente nome, telefone, logo e cor, exigindo motivo e registrando ator, data e campos alterados.
- [x] Arquivar e restaurar sem exclusão; contas arquivadas ficam fora da lista operacional padrão e preservam os dados.
- [x] Exigir escolha explícita de `ACTIVE` ou `PAUSED` na restauração.

### 9.3 Exclusao permanente manual (etapa futura)

- [x] Não excluir dados automaticamente ao pausar ou arquivar; manter arquivamento reversível como comportamento implementado.
- [ ] Em etapa posterior, avaliar uma acao manual de exclusao permanente dentro da console, sem cron ou purga automatica.
- [ ] Antes de habilitar a acao, definir retencao, efeitos em backups e metricas agregadas, autorizacao reforcada, previa de impacto, motivo obrigatorio, confirmacao forte, auditoria duravel e eventual aprovacao por segunda pessoa.

### 9.4 Criterios de aceite

- [x] Estatísticas não expõem dados pessoais de clientes e suprimem grupos pequenos.
- [x] Pausar bloqueia novas sessões e pedidos públicos sem apagar ou alterar agendamentos existentes.
- [x] Arquivar/restaurar é reversível, auditável e não executa hard delete.
- [ ] Exclusao permanente, se aprovada, e sempre manual, explicita e auditada; nunca automatica.

## Refinamentos de produto

### Liberacao progressiva da agenda (implementada)

- [x] Abertura publica inicial ate hoje local +30 dias; ADMIN e PROFESSIONAL podem alterar a data inclusiva ate hoje local +90 dias.
- [x] Aplicar o limite no backend para consulta e criacao publica; o seletor apresenta datas em paginas de oito ate o limite, no timezone IANA do tenant.
- [x] Permitir consulta e criacao assistidas alem da janela publica, sem teto maximo adicional nesta versao; continuam valendo antecedencia minima, expediente e conflitos.
- [x] Reduzir a data nao apaga nem cancela agendamentos ja existentes.
- [x] Cobrir autorizacao, isolamento por tenant, validacao de datas, inclusividade e fluxo assistido nos 80 testes Vitest e 3 cenarios Playwright.
- [x] Gerar a migration `0004_public_booking_until.sql`; aplicacao em producao fica sob responsabilidade do proprietario, conforme [guia de migration manual](./MIGRATION_GUIDE_SUPERADMIN.md).

### Atribuicao rapida de profissional (implementada)

- [x] ADMIN pode atribuir um profissional ativo direto no cartao do agendamento `PENDENTE`/`CONFIRMADO`, sem abrir a edicao completa.
- [ ] Exigir profissional na confirmacao (regra ainda nao aprovada).

### Divulgacao da loja (implementada)

- [x] Dashboard do ADMIN exibe o nome da loja no topo, o link publico e um botao que copia o convite com nome + link para enviar a novos clientes.

### Ajuda contextual (implementada)

- [x] Botao flutuante "Ajuda" em todas as telas do painel autenticado, com perguntas e respostas diferentes conforme a pagina.
- [x] Contato direto com o suporte (WhatsApp e e-mail) escondido no final do painel, atras de "Ainda precisa de ajuda?".

### Agenda em calendario e permissoes (implementada)

- [x] Alternancia Lista/Calendario na tela de Agendamentos, com calendario mensal, contagem por dia, navegacao de mes, botao Hoje e lista do dia selecionado.
- [x] PROFESSIONAL ve, edita e altera status somente dos proprios agendamentos; ADMIN ve e opera em toda a agenda.
- [x] ADMIN ativo tambem pode ser escolhido como profissional; usuarios inativos nao aparecem nas opcoes.
- [ ] Exigir profissional na confirmacao (regra ainda nao aprovada).
- [ ] Separar "acesso ao painel" de "atende clientes" (ex.: dono continua ADMIN, mas para de atender) — precisa de campo/regra propria.

### Escolha de profissional no agendamento publico (implementada)

- [x] Etapa "Profissional" no fluxo publico, listando somente `ADMIN` e `PROFESSIONAL` ativos, com id e nome (sem e-mail ou telefone).
- [x] O agendamento publico salva o profissional escolhido; o pedido ja aparece na agenda dele.
- [x] Conflito e disponibilidade por profissional: profissionais diferentes podem atender no mesmo horario; o mesmo profissional e pedidos sem profissional bloqueiam a sobreposicao.
- [x] A disponibilidade do agendamento assistido considera o profissional selecionado.
- [x] Regra de conflito atualizada no trigger `check_appointment_conflict` e nas consultas da API; sem tabela ou coluna nova.
- [ ] Horario de trabalho individual por profissional (hoje o expediente ainda e o global do estabelecimento).

### Telefone e contato publico (implementada na branch)

- [x] Telefone/WhatsApp obrigatorio no cadastro e na edicao da Equipe; o admin criado no provisionamento recebe o telefone da loja.
- [x] Migration `0005_users_phone.sql` adiciona `users.phone` e preenche os usuarios existentes com o telefone da loja (aplicada em producao em 2026-12-19).
- [x] Contato publico usa o telefone do profissional escolhido; sem escolha, usa o primeiro `ADMIN` ativo (principal), com fallback para o telefone da loja.
- [x] Ajuda publica com FAQ e botao de WhatsApp; a confirmacao do agendamento usa o mesmo contato resolvido.
- [x] O envio pelo WhatsApp continua manual via link `wa.me`.
- [ ] Envio automatico de mensagens via API oficial do WhatsApp.
- [ ] Revisar a regra de exposicao do telefone (hoje fica publico depois que o cliente seleciona o profissional).

### Relatorios por profissional (implementado no codigo; migration 0006 aplicada em producao)

- [x] Gravar snapshot de preco e duracao do servico no agendamento e `completed_at` na conclusao.
- [x] Criar `GET /api/v1/admin/reports/overview` com totais, por profissional, por servico, serie diaria e status; ADMIN ve todos, PROFESSIONAL ve o proprio.
- [x] Criar tela `/admin/relatorios` com periodo, cartoes, barras por profissional, evolucao por dia, quebra por servico e status.
- [x] Incluir ADMIN ativo no filtro e nas linhas do relatorio, alem de profissionais ativos com zero e a linha "Sem profissional".
- [x] Cobrir agregacao, fuso do tenant, isolamento, permissoes e snapshot nos testes.
- [x] Aplicar a migration `0006_report_snapshots.sql` em producao com credencial owner antes do deploy (aplicada em 2026-12-19).

## Backlog pos-MVP

##### 📩 Convite de Profissionais via WhatsApp

- [ ] **Modelagem:** Criar a tabela `invitations` (`tenant_id`, `email`, `name`, `phone`, `token`, `status`, `expires_at`).
- [ ] **Backend (API):**
  - [ ] Implementar `POST /api/v1/admin/invitations` (Auth ADMIN, validações Zod, geração de token UUID/JWT e montagem de link wa.me).
  - [ ] Implementar `GET /api/v1/public/invitations/validate` (Pública, valida status `PENDING` e expiração).
  - [ ] Implementar `POST /api/v1/public/invitations/accept` (Pública, criação do usuário `PROFESSIONAL` e atualização do status para `ACCEPTED`).
- [ ] **Frontend (Web):**
  - [ ] Interface no painel admin para inserção de dados do profissional com ação de copiar/abrir link do WhatsApp.
  - [ ] Página pública `/accept-invite?token=...` para definição de senha.
  - [ ] Tratamento de token inválido/expirado.

##### 👥 Clientes como mini-CRM (Fase 1 implementada na branch `feat/clientes-crm`)

- [x] Enriquecer a lista com última visita, último serviço/profissional, total de visitas e próximo agendamento.
- [x] Exibir a listagem em cartões enxutos, com o histórico completo ao clicar no cliente.
- [x] Adicionar botão individual de WhatsApp com mensagem pré-definida (retorno, lembrete, convite e pós-atendimento).
- [x] Aplicar filtros de retorno 30+, com agendamento e sem visita.
- [ ] Persistir modelos de mensagem por estabelecimento e registrar opt-in/opt-out.
- [ ] Transmissão em massa somente depois de API oficial, opt-in/opt-out e consentimento.
- Detalhes, fases e decisões em [IDEIA_CLIENTES_CRM.md](./IDEIA_CLIENTES_CRM.md).

- [ ] Notificacoes automaticas via API oficial do WhatsApp.
- [ ] Pagamentos online de sinal ou reserva.
- [ ] Horario de trabalho individual por profissional (o conflito de agenda ja e por profissional).
- [ ] Reagendamento pelo cliente.
- [ ] Multiplos servicos no mesmo agendamento (ex.: corte + barba + bigode), com preco e duracao totais; analise em `docs/IDEIA_MULTIPLOS_SERVICOS.md`.
- [ ] Historico detalhado e relatorios financeiros.
