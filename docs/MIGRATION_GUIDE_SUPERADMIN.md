# Guia de aplicação — Console Superadmin, agenda, telefone e relatórios

Este procedimento documenta a aplicação das migrations da Console da Plataforma, da janela progressiva da agenda, do telefone dos membros e dos relatórios por profissional no banco real.

> **Estado do banco real em 2026-12-19:** o banco de produção foi recriado com o
> schema atualizado. As migrations `0003_familiar_shockwave`,
> `0004_public_booking_until` e `0005_users_phone` já constavam no journal, e a
> `0006_report_snapshots` foi aplicada com o helper `db:apply:checked`. O trigger
> `check_appointment_conflict` já estava na versão por profissional e foi
> reaplicado pelo helper. A `0006` desativa esse trigger apenas durante o backfill
> de preço/duração e o reativa dentro da mesma transação. Antes de supor que
> `0003`/`0004` estão pendentes em um próximo ciclo, confira
> `drizzle.__drizzle_migrations` no banco real.

## O que as migrations alteram

`backend/drizzle/0003_familiar_shockwave.sql`:

- adiciona `tenants.status` (`ACTIVE` por padrão), `paused_at` e `archived_at`, sem apagar dados existentes;
- cria `platform_admins`, identidade separada dos usuários dos salões;
- cria `platform_audit_logs`, com vínculo opcional ao tenant e índices;
- adiciona índices e uma constraint para os três estados permitidos.

`backend/drizzle/0004_public_booking_until.sql`:

- adiciona `tenants.public_booking_until` como `DATE NOT NULL`;
- preenche tenants existentes com a data local do estabelecimento +30 dias;
- define um default SQL de `CURRENT_DATE + 30`; o provisionamento da aplicação calcula
  explicitamente hoje +30 no timezone do novo tenant.

`backend/drizzle/0005_users_phone.sql`:

- adiciona `users.phone` (opcional no banco para compatibilidade);
- preenche os usuários existentes com o telefone do estabelecimento, normalizado
  para DDD + número quando o telefone da loja vier com o prefixo `55`;
- o cadastro e a edição de membros exigem o telefone na API/Equipe.

`backend/drizzle/0006_report_snapshots.sql`:

- adiciona `appointments.service_price`, `appointments.service_duration_minutes` e
  `appointments.completed_at`;
- preenche os agendamentos existentes com o preço e a duração atuais do serviço como
  aproximação histórica;
- cria o índice `idx_appointments_tenant_professional_time`;
- desativa o trigger `trg_appointment_conflict` apenas durante o backfill e o reativa
  na mesma transação. Sem isso, o `UPDATE` em dados históricos sobrepostos pode ser
  rejeitado pelo próprio trigger de conflito;
- deixa `completed_at` nulo nos agendamentos concluídos antes da migration, pois o
  momento real da conclusão não foi registrado historicamente.

O comando de aplicação também reaplica `database/rls.sql` e `database/constraints.sql`. Esses scripts são idempotentes para a configuração esperada do StudioFy; o segundo recria os triggers de integridade e o trigger append-only da auditoria. Não rode `npm run db:migrate` para esta etapa, pois esse script também executa `drizzle-kit generate` e pode gerar arquivos novos localmente. O comando manual recomendado é `npm run db:apply:checked`: ele lê `.env` da raiz ou de `backend/`, testa permissões sem alteração e só então chama o runner `db:rls` existente.

## Antes de começar

1. Faça e valide um backup/snapshot restaurável do banco real. Execute em uma janela de mudança e tenha acesso à pessoa responsável pelo PostgreSQL.
2. Confirme que o checkout contém o helper `db:apply:checked` e os arquivos `0003_familiar_shockwave.sql`, `0004_public_booking_until.sql`, `0005_users_phone.sql`, `0006_report_snapshots.sql` e os snapshots/journal Drizzle atualizados. O helper aplica somente as migrations pendentes, em ordem. Não edite o SQL versionado nem gere migration no servidor.
3. Confirme host e nome do banco sem imprimir a URL completa ou credenciais. Verifique o histórico Drizzle em `drizzle.__drizzle_migrations`; a migration nova deve aparecer somente depois da aplicação. Se o histórico real divergir dos arquivos `backend/drizzle/meta/_journal.json`, pare e reconcilie o estado com a pessoa responsável pelo banco antes de continuar.
4. Prefira uma URL de migração (`MIGRATION_DATABASE_URL`) com ownership/privilégios suficientes para criar/alterar tabelas e constraints. A URL da aplicação (`DATABASE_URL`) deve continuar usando a role restrita, sem `SUPERUSER` e sem `BYPASSRLS`. Não conceda `BYPASSRLS` à role da aplicação. Se só houver `DATABASE_URL`, o helper tenta primeiro uma checagem somente de leitura; ele aborta antes de migrar se a role não tiver permissões. O helper não concede nem contorna privilégios.
5. Defina `PLATFORM_JWT_SECRET` com um segredo aleatório forte de pelo menos 32 caracteres, diferente de `JWT_SECRET`, e mantenha `PLATFORM_JWT_EXPIRES_IN=15m`. Configure esses valores no gerenciador de segredos do ambiente, sem commitá-los, copiá-los para tickets ou mostrá-los em logs.

## Aplicar migration e políticas

O helper carrega `backend/.env` e, como fallback, `.env` na raiz; variáveis já exportadas no processo têm prioridade. Para a etapa de migration, basta uma das URLs abaixo:

- `MIGRATION_DATABASE_URL`: preferida; conexão temporária de migration/owner para o banco real;
- `DATABASE_URL`: fallback, que pode ser uma role restrita de runtime e por isso será submetida ao preflight antes de qualquer migration.

Se ambas estiverem configuradas, confirme por um método que não exiba usuário, senha ou query string que apontam para o mesmo banco real. `JWT_SECRET` e `PLATFORM_JWT_SECRET` são necessários para a aplicação autenticada após o deploy, mas não são necessários para executar o helper de migration. Instale as dependências e execute da raiz do checkout:

```bash
npm ci --prefix backend
npm run db:apply:checked
```

Se você só tem a credencial que já está no `.env`, não precisa criar outra variável nem
outra chave no Neon: sem `MIGRATION_DATABASE_URL`, o helper usa `DATABASE_URL`, mostra
o aviso, faz o preflight e pede as confirmações (incluindo `USAR DATABASE_URL`). A role
precisa ter permissões de proprietária nas tabelas e funções; se o preflight reprovar,
pare e providencie uma conexão com ownership, sem dar `BYPASSRLS` à role da API.

O helper mostra somente host/banco/fonte da URL — nunca a URL completa — e não aceita credenciais como argumentos do shell. No fluxo normal ele pede para confirmar `host/banco`, testa permissões de DDL e ownership das tabelas/funções necessárias e exige uma confirmação textual final antes de alterar algo. Ele **não gera migrations**: após aprovação, chama `db:rls` para aplicar migrations pendentes do journal e então executar `database/rls.sql` e `database/constraints.sql`.

Para testar sem conexão ou alteração, use `npm run db:apply:checked --prefix backend -- --dry-run`. Para conectar e verificar permissões sem aplicar nada, use `npm run db:apply:checked --prefix backend -- --check-only`. Aguarde código de saída zero; não interrompa o fluxo normal entre migrations e scripts de segurança. Se o preflight retornar falta de `CREATE`/ownership — como no erro de permissão do banco — pare: solicite ao provedor/administrador uma credencial temporária de owner/migration e configure `MIGRATION_DATABASE_URL`. A mesma `DATABASE_URL` só pode ser usada para migrar se o preflight passar e você confirmar explicitamente; o helper não consegue transformar uma role restrita em uma role de migration.

## Permissões mínimas da role de aplicação

Após a migration, confira se a role usada por `DATABASE_URL` consegue ler e inserir a identidade e a auditoria, e atualizar o lifecycle/perfil do tenant. Se essas permissões ainda não existirem, aplique os grants com uma role proprietária, ajustando o nome `studiofy_app` para a role real:

```sql
GRANT SELECT, INSERT ON platform_admins TO studiofy_app;
GRANT SELECT, INSERT ON platform_audit_logs TO studiofy_app;
GRANT SELECT, UPDATE ON tenants TO studiofy_app;
```

Não conceda `UPDATE` nem `DELETE` em `platform_audit_logs`; o trigger do banco também bloqueia essas operações. A role normal continua sem `BYPASSRLS`. Os grants existentes nas tabelas de negócio e sequences não devem ser removidos por este procedimento.

## Recriar o banco do zero (somente desenvolvimento)

Quando o banco é descartável e não há dados a preservar — típico de um banco de desenvolvimento ainda sem uso real — recriar os schemas é mais barato do que reconciliar migrations. O helper `db:reset` faz isso com trava:

```bash
MIGRATION_DATABASE_URL='postgresql://owner:senha@host/banco' npm run db:reset -- --seed
```

- prefere `MIGRATION_DATABASE_URL` com ownership de `public` e `drizzle` e, na falta dela, usa `DATABASE_URL` somente depois do preflight de ownership;
- recusa quando a credencial de exclusão é a mesma role de aplicação, porque as tabelas nasceriam sob posse dela e o RLS não valeria;
- lê `DATABASE_URL` apenas para descobrir a role de aplicação e aplicar os grants;
- mostra somente host/banco/fonte e exige a frase `EXCLUIR <host>/<banco>`;
- apaga `drizzle` e `public` em transação, roda `db:rls` (migrations + `rls.sql` + `constraints.sql`), aplica grants, valida tabelas/migrations/RLS/triggers e, com `--seed`, popula o tenant de demonstração;
- `--dry-run` mostra o alvo sem conectar e `--check-only` valida o preflight sem apagar nada.

Os grants aplicados pelo `db:reset` seguem o mesmo conjunto amplo usado no CI (`SELECT, INSERT, UPDATE, DELETE` em todas as tabelas). Para produção, use os grants mínimos desta seção — a trilha da plataforma é protegida pelo trigger, mas não deve receber `UPDATE`/`DELETE`.

## Verificações após a aplicação

Conectado ao banco real com uma role de inspeção apropriada, confirme:

```sql
SELECT id, created_at FROM drizzle.__drizzle_migrations ORDER BY id;
SELECT id, created_at FROM drizzle.__drizzle_migrations WHERE created_at IN (1793879291270, 1793890523999, 1797465748479, 1797691497321);

SELECT column_name, column_default, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'tenants'
  AND column_name IN ('status', 'paused_at', 'archived_at', 'public_booking_until')
ORDER BY column_name;

SELECT column_name, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'users'
  AND column_name = 'phone';

SELECT count(*) AS usuarios_sem_telefone
FROM users
WHERE phone IS NULL;

SELECT column_name, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'appointments'
  AND column_name IN ('service_price', 'service_duration_minutes', 'completed_at')
ORDER BY column_name;

SELECT count(*) AS agendamentos_sem_snapshot
FROM appointments
WHERE service_price IS NULL OR service_duration_minutes IS NULL;

SELECT count(*) AS tenants_sem_data_publica
FROM tenants
WHERE public_booking_until IS NULL;

SELECT to_regclass('public.platform_admins'), to_regclass('public.platform_audit_logs');

SELECT tgname
FROM pg_trigger
WHERE tgrelid = 'public.platform_audit_logs'::regclass
  AND NOT tgisinternal;
```

Confirme também que os tenants existentes aparecem com `status = 'ACTIVE'`, que `tenants_sem_data_publica` é zero, que `usuarios_sem_telefone` é zero, que `agendamentos_sem_snapshot` é zero, que os índices e a constraint de status estão presentes, e que a role da aplicação não tem `SUPERUSER` nem `BYPASSRLS`. Faça um smoke test controlado de login da aplicação, da console e leitura de Configurações > Agenda sem pausar ou arquivar um salão real durante a validação.

Para conferir a distribuição dos estados sem exibir dados de clientes:

```sql
SELECT status, count(*) FROM tenants GROUP BY status ORDER BY status;
```

## Criar o primeiro superadmin

Só faça este passo depois da migration, grants, deploy da versão correspondente e configuração do `PLATFORM_JWT_SECRET`. O comando não oferece cadastro público; ele cria uma linha em `platform_admins` e hasheia a senha. Execute-o com `DATABASE_URL` apontando para a role de aplicação do banco real e informe os valores interativamente, sem colocá-los no histórico do shell:

```bash
read -r -p "Nome do superadmin: " PLATFORM_ADMIN_NAME
read -r -p "E-mail do superadmin: " PLATFORM_ADMIN_EMAIL
read -r -s -p "Senha do superadmin (mínimo 12 caracteres): " PLATFORM_ADMIN_PASSWORD
printf '\n'
export PLATFORM_ADMIN_NAME PLATFORM_ADMIN_EMAIL PLATFORM_ADMIN_PASSWORD
npm run platform-admin:create --prefix backend
unset PLATFORM_ADMIN_NAME PLATFORM_ADMIN_EMAIL PLATFORM_ADMIN_PASSWORD
```

A senha não deve ser compartilhada nem reutilizada. O login fica em `/superadmin/login`. Antes de liberar o acesso a mais pessoas, lembre que MFA ainda não está implementado e que o token do navegador usa `sessionStorage`; essas limitações estão registradas em `SECURITY_AND_PRIVACY.md`.

## Rollback e cuidados

A migration é aditiva. Se houver problema após o deploy, a reversão preferida é voltar o código da aplicação para a versão anterior **mantendo o schema aditivo**. Não remova as tabelas, colunas, registros de auditoria nem entradas do journal como tentativa de rollback; isso pode perder trilha de auditoria ou quebrar uma versão já implantada. Não há migration destrutiva de downgrade. Qualquer restauração de backup deve seguir o plano de recuperação normal da operação e ser validada antes de reabrir o serviço.
