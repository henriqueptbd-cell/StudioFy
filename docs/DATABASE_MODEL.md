# 🗄️ Modelagem de Banco de Dados e Diagramas UML — StudioFy

Este documento contém a modelagem conceitual e lógica do banco de dados relacional PostgreSQL do **StudioFy**, bem como os diagramas UML que orientam as regras de segurança e transição de estados.

---

## 📊 1. Diagrama Entidade-Relacionamento (ERD)

O diagrama abaixo representa a estrutura de tabelas, tipos de dados e relacionamentos com isolamento Multi-tenant via `tenant_id`.

```mermaid
erDiagram
    TENANTS ||--o{ USERS : "possui"
    TENANTS ||--o{ SERVICES : "oferece"
    TENANTS ||--o{ SCHEDULE_CONFIGS : "configura"
    TENANTS ||--o{ CUSTOMERS : "registra"
    TENANTS ||--o{ APPOINTMENTS : "gerencia"

    CUSTOMERS ||--o{ APPOINTMENTS : "solicita"
    SERVICES ||--o{ APPOINTMENTS : "pertence a"
    USERS ||--o{ APPOINTMENTS : "atende (opcional)"

    TENANTS {
        uuid id PK
        string name
        string slug UK
        string phone
        string timezone
        date public_booking_until
        string logo_url
        string primary_color
        timestamp created_at
        timestamp updated_at
    }

    USERS {
        uuid id PK
        uuid tenant_id FK
        string name
        string email
        string phone
        string password_hash
        string role
        boolean active
        timestamp created_at
    }

    SERVICES {
        uuid id PK
        uuid tenant_id FK
        string name
        string description
        integer duration_minutes
        decimal price
        boolean active
    }

    SCHEDULE_CONFIGS {
        uuid id PK
        uuid tenant_id FK
        integer day_of_week
        time open_time
        time close_time
        boolean is_closed
    }

    CUSTOMERS {
        uuid id PK
        uuid tenant_id FK
        string name
        string phone
        timestamp created_at
    }

    APPOINTMENTS {
        uuid id PK
        uuid tenant_id FK
        uuid customer_id FK
        uuid service_id FK
        uuid professional_id FK
        timestamp start_time
        timestamp end_time
        numeric service_price
        int service_duration_minutes
        string status
        timestamp expires_at
        timestamp completed_at
        timestamp created_at
    }

```

---

## 🔄 2. Diagrama UML de Estados (Ciclo de Vida do Agendamento)

Abaixo é apresentado o modelo UML de máquina de estados para controle rigoroso das transições de um agendamento na camada de domínio.

```mermaid
stateDiagram-v2
    [*] --> PENDENTE : Cliente envia solicitação

    PENDENTE --> CONFIRMADO : Profissional/Admin aprova
    PENDENTE --> RECUSADO : Profissional/Admin nega
    PENDENTE --> CANCELADO : Expirado por Timeout (12h)

    CONFIRMADO --> CONCLUIDO : Atendimento finalizado
    CONFIRMADO --> CANCELADO : Cancelamento prévio

    RECUSADO --> [*]
    CANCELADO --> [*]
    CONCLUIDO --> [*]

```

---

## 🔐 3. Dicionário de Dados & Estratégia de Isolamento (RLS)

### Regra de Segurança Multi-Tenant (Row Level Security)

- **Chave Discriminadora:** Toda tabela (exceto `tenants`) contém a coluna `tenant_id` como Chave Estrangeira com restrição `ON DELETE CASCADE`.
- **Políticas do Postgres (RLS):** As consultas utilizam a variável de sessão `app.current_tenant_id` configurada pela conexão transacional (`withTenant`).
- **Regra de Isolamento:**

$$\text{Acesso Autorizado} \iff \text{linha.tenant\_id} = \text{current\_setting('app.current\_tenant\_id')}$$

### `tenants.public_booking_until`

- Tipo PostgreSQL `DATE`, não nulo, no formato ISO `YYYY-MM-DD`.
- Representa a última data-calendário, inclusive, em que o cliente pode iniciar um
  agendamento público; a comparação é feita no timezone IANA do tenant.
- A migration `0004_public_booking_until.sql` preenche tenants existentes com hoje local
  +30 dias. O provisionamento da aplicação também define explicitamente esse valor para
  novos tenants. O default SQL é `CURRENT_DATE + 30`; o código de provisionamento usa a
  data local do estabelecimento para não depender do timezone do servidor.
- A API permite que ADMIN ou PROFESSIONAL configurem entre hoje local e hoje local +90
  dias. Slots e criação públicos validam a coluna no backend; a interface não é a única
  barreira.
- O agendamento assistido não aplica esse limite e ainda respeita antecedência mínima,
  expediente e conflitos. Reduzir a janela não altera reservas já existentes.

### Agenda por profissional e conflito

- `appointments.professional_id` é opcional. A função `check_appointment_conflict()`
  em `database/constraints.sql` e as consultas da API usam a mesma regra:
  - um agendamento com profissional conflita com agendamentos ativos do mesmo
    profissional e com pedidos sem profissional;
  - um agendamento sem profissional conflita com qualquer sobreposição ativa;
  - profissionais diferentes podem atender no mesmo horário.
- A regra é validada no banco pelo trigger e novamente nos casos de uso. A alteração
  não cria tabela nem coluna: atualiza a função do trigger. Em produção, ela é
  aplicada executando `database/constraints.sql` com a role proprietária pelo fluxo
  `db:apply:checked` (o mesmo comando reaplica migrations, RLS e constraints).

### Telefone dos usuários e contato público

- `users.phone` guarda o telefone/WhatsApp do membro da equipe, obrigatório no
  cadastro e na edição pela API/Equipe. A coluna nasceu opcional no banco para
  compatibilidade; a migration `0005_users_phone.sql` preenche os usuários existentes
  com o telefone do estabelecimento.
- O `ADMIN` criado no provisionamento recebe o telefone da loja como telefone inicial.
- O contato público do agendamento usa o telefone do profissional escolhido; sem
  escolha, usa o telefone do primeiro `ADMIN` ativo (principal da loja), com fallback
  para `tenants.phone`.
