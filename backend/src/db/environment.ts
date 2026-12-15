import { existsSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));

export const backendDirectory = resolve(scriptDirectory, '../..');
export const repositoryDirectory = resolve(backendDirectory, '..');

export interface LoadedEnvironment {
  values: Record<string, string | undefined>;
  files: string[];
}

export function loadEnvironment(): LoadedEnvironment {
  const valuesFromFiles: Record<string, string> = {};
  const files: string[] = [];
  const candidates = [resolve(backendDirectory, '.env'), resolve(repositoryDirectory, '.env')];

  for (const filePath of candidates) {
    if (!existsSync(filePath)) continue;
    const parsed = dotenv.parse(readFileSync(filePath));
    for (const [key, value] of Object.entries(parsed)) {
      if (!(key in valuesFromFiles)) valuesFromFiles[key] = value;
    }
    files.push(relative(repositoryDirectory, filePath) || '.env');
  }

  return {
    values: { ...valuesFromFiles, ...process.env },
    files,
  };
}
