import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import pg from 'pg';
import { backendDirectory, loadEnvironment } from './environment.js';
import { resolveMigrationTarget, type MigrationUrlSource } from './migrationSafety.js';

const { Client } = pg;

type ClientInstance = InstanceType<typeof Client>;

const expectedTables = [
  'appointments',
  'customers',
  'platform_admins',
  'platform_audit_logs',
  'schedule_configs',
  'services',
  'tenants',
  'users',
];
const rlsTables = ['appointments', 'customers', 'schedule_configs', 'services', 'users'];
const minimumMigrations = 4;

interface ResetTarget {
  connectionString: string;
  source: MigrationUrlSource;
  hostname: string;
  databaseName: string;
  applicationRole?: string;
}

interface OwnerPreflight {
  databaseName: string;
  roleName: string;
  canCreateInDatabase: boolean;
  canDropPublic: boolean;
  canDropDrizzle: boolean;
  otherConnections: number;
}

interface ResetVerification {
  tables: string[];
  migrationCount: number;
  rlsEnabled: string[];
  triggers: string[];
}

function errorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' ? code : undefined;
}

function quoteIdentifier(identifier: string): string {
  return `"${identifier.replace(/"/g, '""')}"`;
}

function resolveApplicationRole(
  values: Record<string, string | undefined>,
): string | undefined {
  const rawUrl = values.DATABASE_URL?.trim();
  if (!rawUrl) return undefined;
  try {
    const role = decodeURIComponent(new URL(rawUrl).username);
    return role || undefined;
  } catch {
    return undefined;
  }
}

function resolveResetTarget(values: Record<string, string | undefined>): ResetTarget {
  const migrationUrl = values.MIGRATION_DATABASE_URL?.trim();
  const applicationUrl = values.DATABASE_URL?.trim();

  // A credencial de exclusão vem de MIGRATION_DATABASE_URL quando existe; senão,
  // usa DATABASE_URL e deixa o preflight de ownership decidir se ela serve.
  const target = migrationUrl
    ? resolveMigrationTarget({ MIGRATION_DATABASE_URL: migrationUrl })
    : resolveMigrationTarget({ DATABASE_URL: applicationUrl });

  return {
    connectionString: target.connectionString,
    source: target.source,
    hostname: target.hostname,
    databaseName: target.databaseName,
    applicationRole: resolveApplicationRole(values),
  };
}

function printTarget(target: ResetTarget, environmentFiles: string[]): void {
  console.log('\nDestino configurado para exclusão:');
  console.log(`  host: ${target.hostname}`);
  console.log(`  banco: ${target.databaseName}`);
  console.log(`  fonte da credencial: ${target.source}`);
  console.log(
    `  .env: ${environmentFiles.length > 0 ? environmentFiles.join(', ') : 'nenhum; usando variáveis do processo'}`,
  );
  if (target.source === 'DATABASE_URL') {
    console.log(
      '  MIGRATION_DATABASE_URL ausente: usando DATABASE_URL, que precisa passar no preflight de ownership.',
    );
  }
  if (target.applicationRole) {
    console.log(`  role de aplicação (grants): ${target.applicationRole}`);
  } else {
    console.log('  role de aplicação: DATABASE_URL ausente; nenhum grant será aplicado');
  }
}

async function withClient<T>(
  connectionString: string,
  operation: (client: ClientInstance) => Promise<T>,
): Promise<T> {
  const client = new Client({ connectionString, connectionTimeoutMillis: 12_000 });
  try {
    await client.connect();
  } catch (error) {
    const code = errorCode(error);
    throw new Error(
      `Conexão recusada${code ? ` (código ${code})` : ''}. Nenhum schema foi excluído. ` +
        'Confira host, usuário, senha, SSL e allowlist no provedor.',
    );
  }
  try {
    return await operation(client);
  } finally {
    await client.end().catch(() => undefined);
  }
}

async function inspectOwner(connectionString: string): Promise<OwnerPreflight> {
  return withClient(connectionString, async (client) => {
    const result = await client.query(`
      SELECT
        current_database() AS database_name,
        current_user AS role_name,
        has_database_privilege(current_user, current_database(), 'CREATE') AS can_create_in_database,
        CASE
          WHEN to_regnamespace('public') IS NULL
            THEN has_database_privilege(current_user, current_database(), 'CREATE')
          ELSE pg_has_role(current_user, (SELECT nspowner FROM pg_namespace WHERE nspname = 'public'), 'USAGE')
        END AS can_drop_public,
        CASE
          WHEN to_regnamespace('drizzle') IS NULL THEN true
          ELSE pg_has_role(current_user, (SELECT nspowner FROM pg_namespace WHERE nspname = 'drizzle'), 'USAGE')
        END AS can_drop_drizzle,
        (SELECT count(*)::int FROM pg_stat_activity
          WHERE datname = current_database() AND pid <> pg_backend_pid()) AS other_connections
    `);
    const row = result.rows[0] as
      | {
          database_name: string;
          role_name: string;
          can_create_in_database: boolean;
          can_drop_public: boolean;
          can_drop_drizzle: boolean;
          other_connections: number;
        }
      | undefined;
    if (!row) throw new Error('O preflight não retornou metadados do banco.');

    return {
      databaseName: row.database_name,
      roleName: row.role_name,
      canCreateInDatabase: row.can_create_in_database,
      canDropPublic: row.can_drop_public,
      canDropDrizzle: row.can_drop_drizzle,
      otherConnections: row.other_connections,
    };
  });
}

function printPreflight(result: OwnerPreflight, applicationRole?: string): string[] {
  console.log(`\nConectado ao banco ${result.databaseName} com a role ${result.roleName}.`);
  const issues: string[] = [];
  if (!result.canCreateInDatabase) issues.push('permissão CREATE no banco');
  if (!result.canDropPublic) issues.push('ownership do schema public');
  if (!result.canDropDrizzle) issues.push('ownership do schema drizzle');
  if (applicationRole && applicationRole === result.roleName) {
    issues.push(
      'a credencial de exclusão é a mesma role da aplicação: as tabelas ficariam sob posse ' +
        'dessa role e o RLS não valeria para ela. Use credenciais distintas para MIGRATION_DATABASE_URL e DATABASE_URL',
    );
  }

  if (issues.length === 0) {
    console.log('Preflight de exclusão: aprovado.');
  } else {
    console.error('Preflight reprovado; nenhum schema foi excluído:');
    for (const issue of issues) console.error(`  - ${issue}`);
    console.error(
      '\nUse em MIGRATION_DATABASE_URL uma credencial proprietária (owner) do banco. ' +
        'Se a sua credencial atual não tem ownership, pegue a connection string do owner no ' +
        'painel do provedor (no Neon: Connect → role neondb_owner). ' +
        'Não use nem conceda BYPASSRLS à role da API.',
    );
  }

  if (result.otherConnections > 0) {
    console.warn(
      `\nAviso: há ${result.otherConnections} outra(s) conexão(ões) aberta(s) neste banco. ` +
        'Pare a API/dev server antes de continuar para evitar bloqueio de lock.',
    );
  }

  return issues;
}

async function resetSchemas(connectionString: string): Promise<void> {
  await withClient(connectionString, async (client) => {
    await client.query("SET lock_timeout = '5s'");
    await client.query("SET statement_timeout = '180s'");
    await client.query('BEGIN');
    try {
      await client.query('DROP SCHEMA IF EXISTS drizzle CASCADE');
      await client.query('DROP SCHEMA IF EXISTS public CASCADE');
      await client.query('CREATE SCHEMA public');
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      const code = errorCode(error);
      throw new Error(
        `Falha ao excluir os schemas${code ? ` (código ${code})` : ''}. ` +
          'A transação foi revertida; confira conexões abertas e tente novamente.',
      );
    }
  });
}

async function applyApplicationGrants(
  connectionString: string,
  role: string,
): Promise<void> {
  const quotedRole = quoteIdentifier(role);
  await withClient(connectionString, async (client) => {
    const roleExists = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [role]);
    if (roleExists.rowCount === 0) {
      throw new Error(
        `A role de aplicação "${role}" não existe neste cluster. Crie-a antes de aplicar os grants ` +
          '(o SQL está em .github/workflows/ci.yml).',
      );
    }

    await client.query(`GRANT USAGE ON SCHEMA public TO ${quotedRole}`);
    await client.query(
      `GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${quotedRole}`,
    );
    await client.query(
      `GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO ${quotedRole}`,
    );
  });
}

async function verifyReset(connectionString: string): Promise<ResetVerification> {
  return withClient(connectionString, async (client) => {
    const tablesResult = await client.query(
      `SELECT c.relname
         FROM pg_class c
         JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relkind = 'r'
        ORDER BY c.relname`,
    );
    const tables = tablesResult.rows.map((row) => (row as { relname: string }).relname);

    const migrationResult = await client.query(
      'SELECT count(*)::int AS total FROM drizzle.__drizzle_migrations',
    );
    const migrationCount = (migrationResult.rows[0] as { total: number } | undefined)?.total ?? 0;

    const rlsResult = await client.query(
      `SELECT relname
         FROM pg_class
        WHERE relnamespace = 'public'::regnamespace
          AND relkind = 'r'
          AND relrowsecurity
          AND relname = ANY($1::text[])
        ORDER BY relname`,
      [rlsTables],
    );
    const rlsEnabled = rlsResult.rows.map((row) => (row as { relname: string }).relname);

    const triggerResult = await client.query(
      `SELECT tgname FROM pg_trigger WHERE NOT tgisinternal ORDER BY tgname`,
    );
    const triggers = triggerResult.rows.map((row) => (row as { tgname: string }).tgname);

    return { tables, migrationCount, rlsEnabled, triggers };
  });
}

function printVerification(result: ResetVerification): string[] {
  const missingTables = expectedTables.filter((table) => !result.tables.includes(table));
  const missingRls = rlsTables.filter((table) => !result.rlsEnabled.includes(table));
  const requiredTriggers = ['trg_appointment_conflict', 'trg_platform_audit_immutable'];
  const missingTriggers = requiredTriggers.filter((trigger) => !result.triggers.includes(trigger));

  console.log('\nVerificação pós-reset:');
  console.log(`  tabelas criadas: ${result.tables.length}`);
  console.log(`  migrations registradas: ${result.migrationCount}`);
  console.log(`  RLS ativa: ${result.rlsEnabled.length}/${rlsTables.length}`);
  console.log(`  triggers: ${result.triggers.join(', ') || 'nenhum'}`);

  const issues: string[] = [];
  if (missingTables.length > 0) issues.push(`tabelas ausentes: ${missingTables.join(', ')}`);
  if (result.migrationCount < minimumMigrations) {
    issues.push(`migrations registradas abaixo do esperado (${minimumMigrations})`);
  }
  if (missingRls.length > 0) issues.push(`RLS inativa em: ${missingRls.join(', ')}`);
  if (missingTriggers.length > 0) issues.push(`triggers ausentes: ${missingTriggers.join(', ')}`);

  return issues;
}

async function askForExactText(prompt: string, expected: string): Promise<boolean> {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error('Este comando exige um terminal interativo para confirmar a exclusão.');
  }
  const readline = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await readline.question(prompt)).trim() === expected;
  } finally {
    readline.close();
  }
}

function runNpmScript(script: string, values: Record<string, string | undefined>): number {
  const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const child = spawnSync(npmCommand, ['run', script], {
    cwd: backendDirectory,
    env: { ...values },
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  if (child.error) {
    throw new Error(`Não foi possível iniciar "npm run ${script}".`);
  }
  return child.status ?? 1;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const allowedArgs = new Set(['--dry-run', '--check-only', '--seed']);
  const unexpectedArgs = args.filter((arg) => !allowedArgs.has(arg));
  if (unexpectedArgs.length > 0 || (args.includes('--dry-run') && args.includes('--check-only'))) {
    throw new Error('Uso: npm run db:reset -- [--dry-run | --check-only] [--seed]');
  }

  const dryRun = args.includes('--dry-run');
  const checkOnly = args.includes('--check-only');
  const seed = args.includes('--seed');

  const { values, files } = loadEnvironment();
  const target = resolveResetTarget(values);
  printTarget(target, files);

  if (dryRun) {
    console.log('\nDry run concluído: nada foi conectado, excluído ou migrado.');
    console.log(
      'Ao executar de verdade, este comando exclui os schemas "drizzle" e "public" ' +
        '(mantendo banco e roles), roda db:rls e reaplica os grants da role de aplicação.' +
        (seed ? ' Em seguida, executa db:seed.' : ''),
    );
    return;
  }

  const phrase = `EXCLUIR ${target.hostname}/${target.databaseName}`;
  if (!checkOnly) {
    const accepted = await askForExactText(
      `\nIsto apaga TODAS as tabelas e dados de ${target.hostname}/${target.databaseName}.\n` +
        `Digite "${phrase}" para continuar: `,
      phrase,
    );
    if (!accepted) {
      console.log('Cancelado. Nenhum schema foi excluído.');
      process.exitCode = 1;
      return;
    }
  }

  const preflight = await inspectOwner(target.connectionString);
  if (preflight.databaseName !== target.databaseName) {
    throw new Error(
      `A URL aponta para ${target.databaseName}, mas o servidor conectou a ${preflight.databaseName}. ` +
        'Nenhum schema foi excluído.',
    );
  }
  const issues = printPreflight(preflight, target.applicationRole);
  if (issues.length > 0) {
    process.exitCode = 1;
    return;
  }

  if (checkOnly) {
    console.log('\nChecagem concluída. Nenhum schema foi excluído.');
    return;
  }

  console.log('\nExcluindo os schemas drizzle e public...');
  await resetSchemas(target.connectionString);

  console.log('\nAplicando migrations, RLS e constraints (db:rls)...');
  const migrateStatus = runNpmScript('db:rls', {
    ...values,
    MIGRATION_DATABASE_URL: target.connectionString,
  });
  if (migrateStatus !== 0) {
    throw new Error(
      'O runner de migrations terminou com erro depois do reset. ' +
        'Corrija a causa e rode `npm run db:reset` novamente (o banco já está vazio).',
    );
  }

  if (target.applicationRole) {
    console.log(`\nAplicando grants para a role de aplicação ${target.applicationRole}...`);
    await applyApplicationGrants(target.connectionString, target.applicationRole);
  } else {
    console.warn('\nDATABASE_URL ausente; grants da role de aplicação não foram aplicados.');
  }

  const verification = await verifyReset(target.connectionString);
  const verificationIssues = printVerification(verification);
  if (verificationIssues.length > 0) {
    throw new Error(`Verificação pós-reset reprovada: ${verificationIssues.join('; ')}.`);
  }

  if (seed) {
    console.log('\nPopulando dados de demonstração (db:seed)...');
    const seedStatus = runNpmScript('db:seed', { ...values });
    if (seedStatus !== 0) throw new Error('db:seed terminou com erro.');
  }

  console.log('\nBanco recriado com o schema atual e as políticas de segurança.');
  if (!seed) {
    console.log('Próximos passos opcionais: `npm run db:seed` e `npm run platform-admin:create`.');
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : 'Falha inesperada no helper de reset do banco.',
  );
  process.exitCode = 1;
});
