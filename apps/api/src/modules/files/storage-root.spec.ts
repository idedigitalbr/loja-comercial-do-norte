import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveApiStorageRoot } from './storage-root';

function findWorkspaceRoot(start = process.cwd()): string {
  let current = resolve(start);
  while (!existsSync(join(current, 'pnpm-workspace.yaml'))) {
    const parent = dirname(current);
    if (parent === current) throw new Error('Workspace root not found');
    current = parent;
  }
  return current;
}

describe('resolveApiStorageRoot', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('uses the same storage/uploads directory from the workspace root and API app directory', () => {
    const workspaceRoot = findWorkspaceRoot();
    const fromWorkspaceRoot = resolveApiStorageRoot(workspaceRoot);
    const fromApiAppDir = resolveApiStorageRoot(join(workspaceRoot, 'apps', 'api'));

    expect(fromApiAppDir).toBe(fromWorkspaceRoot);
    expect(existsSync(fromWorkspaceRoot)).toBe(true);
  });

  it('honra o diretório persistente configurado mesmo quando o caminho ainda não existe', () => {
    const workspaceRoot = findWorkspaceRoot();
    const apiRoot = join(workspaceRoot, 'apps', 'api');
    const storageRoot = join(apiRoot, 'volume-persistente-de-teste');
    vi.stubEnv('STORAGE_ROOT', storageRoot);

    expect(resolveApiStorageRoot(workspaceRoot)).toBe(storageRoot);
    expect(resolveApiStorageRoot(apiRoot)).toBe(storageRoot);
  });
});
