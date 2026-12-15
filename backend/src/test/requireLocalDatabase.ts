import { loadEnvironment } from '../db/environment.js';

const localHosts = new Set(['127.0.0.1', 'localhost', '[::1]', '::1']);

function databaseNameFrom(url: URL): string {
  return decodeURIComponent(url.pathname.replace(/^\/+/, ''));
}

const { values } = loadEnvironment();
const rawUrl = values.DATABASE_URL?.trim();

if (!rawUrl) {
  throw new Error(
    'Defina DATABASE_URL para um PostgreSQL local de teste (banco terminado em _test ou _e2e). ' +
      'A suíte cria e altera dados e não pode rodar sem banco.',
  );
}

let parsedUrl: URL;
try {
  parsedUrl = new URL(rawUrl);
} catch {
  throw new Error('DATABASE_URL não é uma URL válida para executar a suíte.');
}

const databaseName = databaseNameFrom(parsedUrl);
if (!localHosts.has(parsedUrl.hostname) || !/(?:_test|_e2e)$/i.test(databaseName)) {
  throw new Error(
    `Testes bloqueados: DATABASE_URL aponta para ${parsedUrl.hostname}/${databaseName}. ` +
      'A suíte cria tenants, agendamentos e outros dados persistentes. Use somente um PostgreSQL ' +
      'local/loopback com banco terminado em _test ou _e2e (como no CI).',
  );
}
