import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { getRateLimitStore, resetRateLimitStores } from './rate-limit.store';

const redisUrl = process.env.REDIS_TEST_URL?.trim();

/**
 * Integração opcional com Redis real. O CI padrão não sobe Redis e mantém a
 * suíte determinística; a Etapa 2 pode executar este arquivo com REDIS_TEST_URL
 * apontando para uma instância local descartável.
 */
describe.skipIf(!redisUrl)('RedisRateLimitStore (integração real)', () => {
  afterAll(async () => {
    await resetRateLimitStores();
  });

  it('incrementa atomicamente e preserva a janela no Redis', async () => {
    const store = getRateLimitStore(redisUrl);
    const key = `redis-test:${randomUUID()}`;

    const first = await store.increment(key, 60_000);
    const second = await store.increment(key, 60_000);

    expect(first.count).toBe(1);
    expect(second.count).toBe(2);
    expect(second.resetAt).toBeGreaterThan(Date.now());
  });
});
