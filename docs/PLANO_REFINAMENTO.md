# Plano de refinamento do StudioFy — foco em relatórios

**Data:** 2026-12-15
**Status:** Fase 0 parcialmente implementada em 2026-12-15 (navegação mobile,
dashboard com dados reais e refinamento visual/movimento — ver
[DESIGN_GUIDELINES.md](./DESIGN_GUIDELINES.md)). A Fase 1 de relatórios também foi
implementada no código e validada localmente; a migration `0006_report_snapshots`
foi aplicada no banco de produção em 2026-12-19.

## 1. Contexto verificado

- O projeto está publicado: frontend em `https://studiofy-nine.vercel.app`, API em
  `https://studiofy-api.vercel.app` e banco PostgreSQL no Neon.
- Em 2026-12-15, `GET /` do frontend, `GET /health` da API e
  `GET /api/v1/public/tenants/salao-do-ze` responderam com sucesso.
- Stack: React 19 + Vite + TanStack Query no `frontend/`; Express 4 + TypeScript +
  Zod + Drizzle + JWT no `backend/`; RLS e constraints em `database/`.
- Fluxos já implementados: agendamento público sem conta, agenda com filtros,
  transições de status, serviços, equipe, clientes, configurações, janela de
  agendamento, agendamento assistido, edição de agendamento e console da plataforma.
- O último WORKLOG registra 101 testes Vitest aprovados. Nesta análise os testes não
  foram reexecutados.

## 2. Lacunas que atrapalham o refinamento

| Lacuna | Evidência | Impacto |
| --- | --- | --- |
| Dashboard com dados fixos | `DashboardPage.tsx` mostrava `—` e "Integração pendente" (resolvido em 2026-12-15) | Primeira tela do dono parecia inacabada |
| Sem relatórios | Nenhuma rota ou tela de relatório | Não existe visão de trabalho por profissional |
| Sem navegação no mobile | `AdminLayout.tsx` no mobile só tinha logo e "Sair" (resolvido em 2026-12-15) | No celular não dava para chegar a Equipe, Clientes, Configurações |
| Preço e duração não congelados | `appointments` guarda só `serviceId`; o serviço pode ser editado | Mudar o preço hoje altera o valor de atendimentos antigos |
| Sem registro de conclusão | `appointments` não tem `completedAt` | Não dá para auditar quando o atendimento foi concluído |
| Sem status de falta | Status possíveis: PENDENTE, CONFIRMADO, RECUSADO, CONCLUIDO, CANCELADO | Não mede no-show; confirmado antigo não concluído fica indefinido |
| Profissional opcional e ADM não atende | `professionalId` nasce `null` no agendamento público; a API só aceita usuário com papel `PROFESSIONAL` | Relatório por profissional fica com "sem profissional"; dono que atende não entra na conta |
| Cron depende de configuração | Workflow só roda com `STUDIOFY_EXPIRY_CRON_ENABLED=true` e segredos | Pendentes podem não expirar em produção sem conferir |
| Documentação desatualizada | ROADMAP ainda marca deploy como pendente | Próximas sessões perdem tempo redescobrindo o estado real |

## 3. Decisões de produto a confirmar

1. **O que conta como "trabalhou":** recomendado contar somente `CONCLUIDO`; os
   demais status entram como informação separada. Horas = soma da duração dos
   serviços concluídos. Não existe relógio de ponto, então é a duração prevista, não
   o tempo real de cadeira.
2. **Valor:** o StudioFy não registra pagamentos. O número financeiro deve se chamar
   "valor produzido" (soma do preço dos serviços concluídos), não "recebido".
3. **Comissão:** só faz sentido depois de definir a regra (percentual por
   profissional, por serviço ou valor fixo). Fica para uma fase posterior.
4. **Permissão:** recomendado ADMIN vê todos, PROFESSIONAL vê apenas o próprio
   relatório. Também precisa decidir se o profissional pode ver valores.
5. **Obrigatoriedade:** exibir "Sem profissional" no relatório e permitir atribuir
   com um toque. Bloquear "Concluir" sem profissional é uma mudança de regra e
   precisa de aprovação.
6. **FALTOU:** criar o status e a transição `CONFIRMADO -> FALTOU` é mudança de
   regra de negócio; precisa de aprovação.
7. **Dono que atende:** permitir que um ADMIN também seja atribuível como
   profissional (flag própria ou papel adicional), em vez de depender de uma conta
   `PROFESSIONAL` separada, é uma decisão estrutural.

## 4. Fase 0 — ganhos rápidos

Objetivo: o painel parecer produto no celular antes dos relatórios.

- [x] Adicionar navegação no layout mobile (menu/drawer) com Dashboard,
  Agendamentos, Serviços, Equipe, Clientes e Configurações. Relatórios entra quando
  a tela existir.
- [x] Conectar os cartões do dashboard a dados reais (hoje, pendentes, clientes e
  serviços ativos).
- [x] Refinar tipografia, contraste da cor do tenant, toque e transições
  (ver [DESIGN_GUIDELINES.md](./DESIGN_GUIDELINES.md)).
- [ ] Conferir as variáveis do workflow de expiração e habilitar o cron se ainda não
  estiver ligado. **Conferido em 2026-12-16:** o workflow está ativo, mas as
  execuções agendadas estão sendo puladas porque as variáveis/segredo do repositório
  não estão configurados (ver WORKLOG). Falta o valor de `STUDIOFY_CRON_SECRET`
  igual ao `CRON_SECRET` da Vercel.
- [ ] Atualizar o `ROADMAP.md` com o que já está publicado.

## 5. Fase 1 — Relatórios (fatia principal)

> **Status:** implementada no código e validada em banco local. A migration
> `0006_report_snapshots.sql` foi aplicada no banco de produção em 2026-12-19.
> O deploy do backend pode seguir com essa migration já presente.

### 5.1 Base de dados

- [x] Adicionar em `appointments` uma cópia do preço e da duração do serviço no
  momento do agendamento (ex.: `servicePrice`, `serviceDurationMinutes`), preenchida
  na criação e atualizada quando o serviço do agendamento mudar.
- [x] Preencher os agendamentos existentes com os valores atuais do serviço,
  documentando que isso é uma aproximação histórica.
- [x] Adicionar `completedAt`, preenchido na transição para `CONCLUIDO`.
- [x] Opcional: índice por `(tenant_id, professional_id, start_time)` para as
  consultas do relatório.

### 5.2 API

Proposta de contrato:

```text
GET /api/v1/admin/reports/overview
  ?from=YYYY-MM-DD&to=YYYY-MM-DD&professionalId=<uuid opcional>
```

- Datas interpretadas no timezone IANA do tenant, inclusive; período máximo
  validado no Zod.
- Resposta no formato `{ success, data }` já usado pelo projeto, com:
  - totais do período: concluídos, minutos, valor produzido, ticket médio;
  - lista por profissional, incluindo a linha "Sem profissional";
  - lista por serviço;
  - série diária;
  - contagem por status.
- Sem nome, telefone ou qualquer PII de cliente: só agregados.
- Toda consulta com `withTenant` (RLS ativa). `professionalId` só pode ser
  consultado por ADMIN; PROFESSIONAL só recebe os próprios dados.

### 5.3 Frontend

- [x] Rota `/admin/relatorios` e item na navegação (desktop e mobile).
- [x] Seletor de período: últimos 7 dias, últimos 30 dias, mês atual e período
  personalizado.
- [x] Cartões: atendimentos concluídos, horas, valor produzido, ticket médio.
- [x] Gráfico de barras por profissional (horas) e tabela com concluídos, horas,
  valor e ticket.
- [x] Quebra por serviço e resumo de status.
- [x] Estados de carregamento, vazio, erro e período sem atendimentos.
- [x] Layout utilizável em tela de celular (o alvo real é o uso no telefone).

### 5.4 Testes e aceite

- [x] Testes de agregação: só CONCLUIDO conta como trabalho, soma de minutos, soma
  do preço congelado, ticket médio e linha sem profissional.
- [x] Testes de fronteira de fuso (atendimento 23h em São Paulo não cai no dia
  seguinte em UTC).
- [x] Teste de isolamento entre tenants e de permissão ADMIN/PROFESSIONAL.
- [x] Alterar o preço de um serviço depois não muda relatório de período antigo.
- [ ] Migration gerada e aplicada manualmente com credencial owner, seguindo o
  guia de migration do projeto. (Gerada; aplicação em produção pendente.)

## 6. Fase 2 — qualidade dos dados e operação

- [x] Fluxo para atribuir profissional na confirmação: ADMIN agora atribui um
  profissional ativo direto no cartão do agendamento `PENDENTE`/`CONFIRMADO`, sem
  abrir a edição completa. A obrigatoriedade de profissional para confirmar ainda
  não foi alterada.
- [ ] Status `FALTOU` (quando aprovado).
- [x] Permitir que ADMIN também seja atribuível como profissional: qualquer usuário
  ativo (`ADMIN` ou `PROFESSIONAL`) pode ser escolhido; desativar o usuário remove
  o acesso e essa opção.
- [x] Agenda do `PROFESSIONAL` restrita aos próprios agendamentos em lista,
  calendário, edição e alteração de status; o `ADMIN` vê e opera em todos.
- [x] Calendário mensal na tela de Agendamentos, com contagem por dia e lista do
  dia selecionado.
- [ ] Revisar permissões de relatório para PROFESSIONAL.
- [ ] Smoke test no deploy com dados reais do uso.

## 7. Fase 3 — evolução

- [ ] Comissão configurável por profissional/serviço.
- [ ] Exportação CSV/impressão do relatório.
- [ ] Comparação com período anterior e taxa de ocupação contra os horários do
  estabelecimento.
- [ ] Caching/otimização quando o volume de agendamentos crescer.

## Ideia futura — múltiplos serviços por agendamento (não iniciada)

Permitir escolher mais de um serviço no mesmo agendamento (ex.: corte + barba +
bigode), com duração e preço totais. Hoje já é possível cadastrar um combo como
serviço único; a seleção múltipla precisaria de uma tabela de linhas do atendimento
e mudanças no fluxo de horários, edição e relatórios. A análise das opções, impactos
e decisões pendentes está em [IDEIA_MULTIPLOS_SERVICOS.md](./IDEIA_MULTIPLOS_SERVICOS.md).

## 8. Ordem recomendada

1. **Fase 0** (rápida, destrava o uso no celular e corrige a primeira impressão).
2. **Fase 1** (relatórios com snapshot de preço/duração desde o começo, antes de
   acumular histórico).
3. **Fase 2** (regras de falta, atribuição e dono que atende, só após confirmar as
   regras de negócio).
4. **Fase 3** (comissão e exportação).

## 9. Fora de escopo agora

- Integração de pagamentos e conciliação financeira.
- Controle de ponto (início/fim real do atendimento).
- Comissão sem regra de negócio definida.
- Mudanças de schema aplicadas em produção sem confirmação humana.
