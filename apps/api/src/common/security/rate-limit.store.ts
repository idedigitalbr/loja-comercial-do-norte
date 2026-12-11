import { createHash } from 'node:crypto';
import Redis from 'ioredis';

export type RateLimitResult = {
  count: number;
  resetAt: number;
};

export interface RateLimitStore {
  increment(key: string, windowMs: number): Promise<RateLimitResult>;
  close?(): Promise<void>;
}

type Bucket = { count: number; resetAt: number };
const MAX_TRACKED_KEYS = 10_000;
const memoryBuckets = new Map<string, Bucket>();

/** Exposto para testes e para limpeza controlada. */
export function resetMemoryRateLimit(): void {
  memoryBuckets.clear();
}

function pruneExpired(now: number): void {
  if (memoryBuckets.size <= MAX_TRACKED_KEYS) return;
  for (const [key, bucket] of memoryBuckets) {
    if (bucket.resetAt <= now) memoryBuckets.delete(key);
  }
}

/**
 * Store de processo único. É o fallback obrigatório quando REDIS_URL não está
 * configurada ou quando o Redis fica indisponível: indisponibilidade de infra
 * não pode derrubar o catálogo nem aplicar bloqueios globais.
 */
export class MemoryRateLimitStore implements RateLimitStore {
  async increment(key: string, windowMs: number): Promise<RateLimitResult> {
    const now = Date.now();
    pruneExpired(now);
    const current = memoryBuckets.get(key);
    if (!current || current.resetAt <= now) {
      const bucket = { count: 1, resetAt: now + windowMs };
      memoryBuckets.set(key, bucket);
      return bucket;
    }
    current.count += 1;
    return current;
  }
}

const REDIS_INCREMENT_SCRIPT = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
local ttl = redis.call('PTTL', KEYS[1])
if ttl < 0 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {current, ttl}
`;

class RedisRateLimitStore implements RateLimitStore {
  private client: Redis | null = null;
  private unavailableUntil = 0;
  private warned = false;

  constructor(
    private readonly redisUrl: string,
    private readonly fallback: RateLimitStore,
  ) {}

  private getClient(): Redis {
    if (this.client) return this.client;
    this.client = new Redis(this.redisUrl, {
      lazyConnect: true,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
      connectTimeout: 1_500,
      retryStrategy: (attempt) => Math.min(attempt * 500, 10_000),
    });
    this.client.on('error', () => {
      // O erro é tratado no increment; o listener evita "unhandled error".
    });
    return this.client;
  }

  private redisKey(key: string): string {
    // Não persistir IP/rota em claro no Redis; o hash mantém a chave estável.
    return `rate-limit:${createHash('sha256').update(key).digest('base64url')}`;
  }

  async increment(key: string, windowMs: number): Promise<RateLimitResult> {
    if (Date.now() < this.unavailableUntil) {
      return this.fallback.increment(key, windowMs);
    }
    try {
      const client = this.getClient();
      if (client.status === 'wait') await client.connect();
      const result = (await client.eval(
        REDIS_INCREMENT_SCRIPT,
        1,
        this.redisKey(key),
        String(windowMs),
      )) as [number, number];
      const count = Number(result[0]);
      const ttl = Math.max(1, Number(result[1]));
      return { count, resetAt: Date.now() + ttl };
    } catch (error) {
      this.unavailableUntil = Date.now() + 30_000;
      if (!this.warned) {
        this.warned = true;
        console.warn(
          `[rate-limit] Redis indisponível; usando fallback em memória por 30s: ${
            error instanceof Error ? error.message : 'erro desconhecido'
          }`,
        );
      }
      return this.fallback.increment(key, windowMs);
    }
  }

  async close(): Promise<void> {
    await this.client?.quit().catch(() => undefined);
    this.client = null;
  }
}

const memoryStore = new MemoryRateLimitStore();
let configuredStore: RateLimitStore | null = null;
let configuredUrl: string | undefined;

/**
 * Retorna o store configurado para o processo. Redis é opcional: sem
 * REDIS_URL (ou se a conexão falhar) o comportamento continua correto em uma
 * única instância através do fallback em memória.
 */
export function getRateLimitStore(redisUrl = process.env.REDIS_URL): RateLimitStore {
  const normalized = redisUrl?.trim() || undefined;
  if (!normalized) return memoryStore;
  if (configuredStore && configuredUrl === normalized) return configuredStore;
  configuredUrl = normalized;
  configuredStore = new RedisRateLimitStore(normalized, memoryStore);
  return configuredStore;
}

/** Exposto para testes. */
export async function resetRateLimitStores(): Promise<void> {
  resetMemoryRateLimit();
  await configuredStore?.close?.();
  configuredStore = null;
  configuredUrl = undefined;
}
