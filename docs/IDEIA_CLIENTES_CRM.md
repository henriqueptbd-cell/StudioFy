# Ideia — página de Clientes como mini-CRM

**Data:** 2026-12-20
**Status:** Fase 1 implementada na branch `feat/clientes-crm`; fases 2+ pendentes.

## Pedido

Transformar a página de Clientes em uma ferramenta de trabalho para o profissional.
Hoje a tela permite buscar, listar e ver dados básicos. A ideia é dar contexto para
voltar a falar com o cliente: um botão que abre o WhatsApp com uma mensagem pronta,
informação da última visita e filtros para saber quem não volta há algum tempo.

## O que já existe hoje

- `/admin/clientes` lista clientes do estabelecimento com busca por nome ou telefone.
- `customers` guarda `id`, `tenant_id`, `name`, `phone` e `created_at`; não há data de
  nascimento nem consentimento de marketing.
- `appointments` guarda o histórico com serviço, profissional, horário, status,
  snapshot de preço/duração e `completed_at`. Com isso, a última visita pode ser
  derivada sem nova coluna: último agendamento `CONCLUIDO` do cliente, com serviço e
  profissional.
- O WhatsApp hoje é manual via link `wa.me`; não existe envio automático nem API
  oficial configurada.
- O profissional pode atender vários clientes da loja, mas o cliente é do
  estabelecimento; não há vínculo automático “cliente deste profissional”.

## Fase 1 implementada (branch `feat/clientes-crm`)

- `GET /api/v1/admin/customers` agora devolve última visita, último
  serviço/profissional, total de visitas e próximo agendamento, agregados por
  telefone.
- `/admin/clientes` usa cartões enxutos (avatar, nome, telefone, um resumo curto e o
  botão de WhatsApp). Clicar no cliente abre os detalhes completos com o histórico em
  quatro blocos: última visita, último atendimento, próximo agendamento e visitas.
- Filtros da lista: **Todos**, **Retorno 30+**, **Com agendamento** e **Sem visita**.
- O botão **WhatsApp** abre um diálogo com as mensagens prontas (retorno, lembrete,
  convite e pós-atendimento), permite editar o texto e abre o `wa.me` com a mensagem.
- Permissões mantidas: `ADMIN` e `PROFESSIONAL` leem a lista; restringir o
  profissional aos próprios clientes segue como decisão pendente.
- Sem migration. Modelos persistidos por estabelecimento, opt-in/out e campanhas em
  massa ficaram para as próximas fases.

![Clientes em lista enxuta com filtros](./screenshots/clientes-crm.png)

![Detalhes do cliente](./screenshots/clientes-crm-detalhes.png)

![Diálogo de WhatsApp com mensagens prontas](./screenshots/clientes-crm-whatsapp.png)

![Diálogo de WhatsApp no mobile](./screenshots/clientes-crm-mobile.png)

![Detalhes do cliente no mobile](./screenshots/clientes-crm-mobile-detalhes.png)

## Primeira versão (sem migration)

Enriquecer a listagem com informações derivadas do histórico:

- última visita (`completed_at` ou início do último `CONCLUIDO`);
- serviço e profissional da última visita;
- total de atendimentos concluídos;
- próximo agendamento (`PENDENTE` ou `CONFIRMADO`);
- dias desde a última visita;
- filtros rápidos: “não vem há 30 dias”, “tem agendamento futuro” e “sem visita”.

Ação principal por cliente:

- **Chamar no WhatsApp**, abrindo `wa.me/<telefone>?text=...` com uma mensagem
  pré-definida e editável.

Modelos iniciais de mensagem:

- retorno: “Olá, {cliente}! Aqui é {profissional} do {salão}. Faz algum tempo desde
  seu último corte. Vamos agendar o próximo? Tenho horários esta semana.”
- convite: “Olá, {cliente}! O {salão} está com horários abertos para esta semana.
  Quer que eu te ajude a reservar?”
- pós-atendimento: “Olá, {cliente}! Obrigado pela visita de hoje. Se quiser já deixar
  o próximo horário marcado, me chama por aqui.”
- lembrete: “Olá, {cliente}! Seu horário no {salão} está marcado para {data} às
  {hora}. Pode confirmar por aqui?”

Regras importantes desta primeira versão:

- o link é individual e manual; nada é enviado automaticamente;
- a mensagem deve ser revisada/editada antes do envio;
- definir se o remetente é o profissional logado, o principal da loja ou quem está
  autenticado na sessão.

## “Transmissão” em massa (fase futura)

“Transmissão” pode significar duas coisas muito diferentes:

1. **Vários contatos individuais:** o profissional seleciona clientes e copia/abre
   links `wa.me`. Funciona sem API oficial, mas continua sendo manual e individual.
2. **Campanha em massa:** um disparo para vários clientes. Isso exige API oficial do
   WhatsApp Business, templates aprovados, controle de opt-in/opt-out, limite de
   frequência e registro de campanha/entregas. Não deve ser feito com automação de
   `wa.me`.

Recomendação: começar pela opção 1. A opção 2 só deve ser planejada depois de
fechadas as regras de consentimento, e com uma tabela de campanhas/entregas e
auditoria.

## Permissões e privacidade

- Decidir se o `PROFESSIONAL` vê todos os clientes da loja ou apenas os que já
  atendeu. O cliente é do estabelecimento; o histórico de atendimentos é o que
  permite uma visão “meus clientes”.
- Telefone é dado pessoal. Exibir somente para quem tem permissão e evitar
  exportação/uso em massa sem consentimento.
- Mensagens promocionais exigem opt-in; mensagens transacionais/operacionais devem
  seguir a regra do canal e a política de privacidade.
- Se houver campanha, registrar consentimento, opt-out, responsável e data.
- Logs de exportação e campanhas devem ser auditáveis.

## Dados e possível migration

A primeira versão não precisa de migration se a última visita e o resumo forem
calculados por query sobre `appointments`. Para escala, avaliar índice adequado
(ex.: `appointments (tenant_id, customer_id, start_time)`).

Possíveis necessidades futuras:

- `customers.whatsapp_opt_in`, `opt_in_at`, `opt_out_at`;
- `customers.birth_date` (aniversários);
- tabela de modelos de mensagem por tenant;
- tabela de campanhas e envios, se a transmissão em massa for aprovada;
- eventual cache de `last_visit_at` se o volume crescer.

## Fases sugeridas

1. **Lista enriquecida + WhatsApp individual (implementada na branch
   `feat/clientes-crm`)** com mensagens prontas (sem migration).
2. **Filtros de retorno + modelos editáveis + opt-in** (migration).
3. **Campanhas em massa** via API oficial, consentimento, opt-out e métricas.
4. **Automações** (lembrete pós-atendimento, retorno após X dias, aniversário) com
   métricas e possibilidade de pausar.

## Decisões pendentes

1. O `PROFESSIONAL` vê todos os clientes ou apenas os que já atendeu? (Na Fase 1,
   ambos leem todos.)
2. Queremos modelos de mensagem persistidos por estabelecimento/profissional? (A
   Fase 1 usa modelos fixos no frontend.)
3. “Transmissão” em massa: API oficial, opt-in/out, limite de frequência e auditoria.
4. Como registrar e exibir o opt-in/opt-out para mensagens promocionais?
5. Aniversário é uma prioridade? Neste caso, precisamos de `birth_date` ou outra
   fonte de data.

## Recomendação

Começar pela lista enriquecida com última visita + botão individual de WhatsApp, sem
migration. Isso entrega valor imediato para o profissional, valida os modelos de
mensagem e evita o risco de uma transmissão em massa antes de ter consentimento e
API oficial.
