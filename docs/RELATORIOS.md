# Relatórios por profissional

A tela **Relatórios** (`/admin/relatorios`) mostra quanto trabalho foi concluído no
período, por profissional e por serviço, com uma visão diária do valor produzido.

> **Regra principal:** somente agendamentos com status `CONCLUIDO` entram nas horas,
> no valor produzido e no ticket médio. Os demais status aparecem apenas na quebra de
> status do período.

## Prints da tela

### Desktop

![Relatórios no desktop](./screenshots/relatorios-desktop.png)

![Relatórios no desktop — parte superior](./screenshots/relatorios-desktop-topo.png)

Filtro por um `ADMIN` que também atende:

![Relatórios filtrados por um ADMIN](./screenshots/relatorios-desktop-filtro-admin.png)

### Mobile

![Relatórios no mobile](./screenshots/relatorios-mobile.png)

Os prints foram gerados em ambiente local com dados de demonstração. O layout foi
conferido em 1440×1000 e 390×844, sem rolagem horizontal na página.

## O que a tela mostra

- **Atendimentos concluídos:** quantidade de agendamentos `CONCLUIDO` no período.
- **Horas trabalhadas:** soma da duração prevista dos serviços concluídos.
- **Valor produzido:** soma dos preços dos serviços concluídos. Não é o valor
  efetivamente recebido, porque o StudioFy ainda não registra pagamentos.
- **Ticket médio:** valor produzido dividido pela quantidade de atendimentos
  concluídos.
- **Por profissional:** linhas com atendimentos concluídos, profissionais ativos com
  zero e uma linha **Sem profissional** para pedidos concluídos sem atribuição.
- **Evolução por dia:** barras com o valor produzido por dia; o número acima de cada
  barra é a quantidade de atendimentos concluídos naquele dia.
- **Por serviço:** quebra do trabalho concluído por serviço.
- **Status no período:** pendentes, confirmados, concluídos, cancelados e recusados,
  com o total de agendamentos do período.

## Regras e permissões

- O período é inclusivo, usa datas civis no fuso IANA do estabelecimento e é aplicado
  sobre a data/hora de início do agendamento.
- Horas e valor usam o **snapshot** de duração e preço gravado no agendamento, não o
  preço atual do catálogo.
- `ADMIN` vê todos os profissionais e pode filtrar por qualquer `ADMIN` ou
  `PROFESSIONAL` do estabelecimento.
- `PROFESSIONAL` vê apenas o próprio relatório; pedir outro profissional retorna
  `403 FORBIDDEN_PROFESSIONAL_REPORT`.
- Profissionais inativos aparecem quando têm trabalho concluído no período, marcados
  como “inativo”; inativos sem trabalho não entram na lista.
- Usuários `ADMIN` ativos também podem atender e aparecem como profissionais. A
  separação entre “acessar o painel” e “atender clientes” ainda é uma decisão futura
  de produto.
- O intervalo máximo por consulta é de 366 dias.

## API

`GET /api/v1/admin/reports/overview?from=YYYY-MM-DD&to=YYYY-MM-DD&professionalId=uuid`

Retorna o período, os totais, a quebra de status, as linhas por profissional, a quebra
por serviço e a série diária. O contrato completo está em
[API_SPECIFICATION.md](./API_SPECIFICATION.md), seção 3.2.2.

## Banco de dados

A funcionalidade usa a migration
[`0006_report_snapshots.sql`](../backend/drizzle/0006_report_snapshots.sql), que:

- adiciona `appointments.service_price`, `appointments.service_duration_minutes` e
  `appointments.completed_at`;
- preenche os agendamentos existentes com o preço e a duração atuais do serviço como
  aproximação histórica;
- cria o índice `idx_appointments_tenant_professional_time`.

A migration anterior, `0005_users_phone`, pertence à entrega de agenda por
profissional e telefone de contato. O `completed_at` fica nulo nos agendamentos que
foram concluídos antes da migration, porque o momento real da conclusão não foi
registrado historicamente.

## Validação

- `backend/src/modules/reports/reports.spec.ts` cobre totais, quebra por profissional,
  inclusão de `ADMIN` ativo, linha “Sem profissional”, profissional inativo sem
  trabalho, quebra por serviço, série diária, fronteira de dia no fuso do tenant,
  isolamento entre tenants, filtro por profissional e permissões.
- A migration `0006` foi validada em PostgreSQL 16 descartável, inclusive o backfill
  de preço/duração.
- A tela foi conferida em desktop e mobile com dados de demonstração.

## Limitações e próximos passos

- Comissão, exportação e status `FALTOU` continuam fora desta entrega.
- O `completed_at` é gravado para auditoria e para uma futura visão “concluídos em”,
  mas o relatório atual usa a data/hora de início do agendamento.
- O campo separado de “atende clientes” ainda não existe; por isso administradores
  ativos aparecem como profissionais.
- O relatório não mede pagamentos, recebimento ou comissão; o valor exibido é o valor
  produzido pelos serviços concluídos.
