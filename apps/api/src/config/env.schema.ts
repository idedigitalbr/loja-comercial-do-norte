import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { z } from 'zod';

/**
 * Feature flags de escopo comercial. Desligadas por padrão (fase 1 = catálogo +
 * cotação): só habilitam com o valor exatamente `true`.
 */
const featureFlag = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true');

export const EnvironmentSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
  DATABASE_URL: z.string().min(1),
  APP_ORIGIN: z.string().url().default('http://localhost:3001'),
  ADMIN_ORIGIN: z.string().url().default('http://localhost:5174'),
  COOKIE_SECRET: z.string().min(16),
  CRM_SESSION_SECRET: z.string().min(32).optional(),
  CRON_SECRET: z.string().min(16),
  SETTINGS_ENCRYPTION_KEY: z.string().optional(),
  // Cadeia de proxies confiáveis para resolver o IP real. Em produção com
  // Caddy na frente da API o padrão é 1; nunca use "true" em produção.
  TRUST_PROXY: z.string().optional(),
  REDIS_URL: z.string().optional(),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).optional(),
  COOKIE_SECURE: z.enum(['true', 'false']).optional(),
  COOKIE_DOMAIN: z.string().optional(),
  FEATURE_CHECKOUT: featureFlag,
  FEATURE_PAYMENTS: featureFlag,
  FEATURE_TRAININGS: featureFlag,
});

export type Environment = z.infer<typeof EnvironmentSchema>;

export function loadEnvironment(): Environment {
  dotenv.config({ path: resolve(__dirname, '../../../../.env') });
  const environment = EnvironmentSchema.parse(process.env);
  if (process.env.NODE_ENV === 'production' && !environment.SETTINGS_ENCRYPTION_KEY) {
    throw new Error('SETTINGS_ENCRYPTION_KEY_REQUIRED');
  }
  return environment;
}
