import { describe, expect, it } from 'vitest';
import { assertProductionConfiguration } from './production.config';

const validKey = Buffer.alloc(32, 7).toString('base64');

function productionEnv(overrides: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  return {
    NODE_ENV: 'production',
    DATABASE_URL: 'postgresql://user:pass@127.0.0.1:5432/store',
    COOKIE_SECRET: 'cookie-secret-long',
    CRON_SECRET: 'cron-secret-long',
    APP_ORIGIN: 'https://loja.example.com',
    ADMIN_ORIGIN: 'https://admin.example.com',
    SETTINGS_ENCRYPTION_KEY: validKey,
    ...overrides,
  };
}

describe('production configuration', () => {
  it('requires a base64 key that decodes to exactly 32 bytes', () => {
    expect(() => assertProductionConfiguration(productionEnv())).not.toThrow();

    expect(() =>
      assertProductionConfiguration(productionEnv({ SETTINGS_ENCRYPTION_KEY: 'not-a-32-byte-key' })),
    ).toThrow('SETTINGS_ENCRYPTION_KEY_INVALID');
  });

  it('fails closed when a required production secret is missing', () => {
    const env = productionEnv();
    delete env.COOKIE_SECRET;

    expect(() => assertProductionConfiguration(env)).toThrow('PRODUCTION_ENV_MISSING:COOKIE_SECRET');
  });

  it('rejects localhost and non-HTTPS origins in production', () => {
    expect(() =>
      assertProductionConfiguration(productionEnv({ APP_ORIGIN: 'http://localhost:3001' })),
    ).toThrow('PRODUCTION_ORIGIN_INVALID');

    expect(() =>
      assertProductionConfiguration(productionEnv({ ADMIN_ORIGIN: 'http://admin.example.com' })),
    ).toThrow('PRODUCTION_ORIGIN_HTTPS_REQUIRED:ADMIN_ORIGIN');
  });

  it('rejects the unsafe boolean trust proxy and accepts an explicit loopback chain', () => {
    expect(() =>
      assertProductionConfiguration(productionEnv({ TRUST_PROXY: 'true' })),
    ).toThrow('PRODUCTION_TRUST_PROXY_UNSAFE');

    expect(() =>
      assertProductionConfiguration(productionEnv({ TRUST_PROXY: 'loopback' })),
    ).not.toThrow();
  });

  it('never accepts SameSite=None without Secure cookies', () => {
    expect(() =>
      assertProductionConfiguration(
        productionEnv({ COOKIE_SAME_SITE: 'none', COOKIE_SECURE: 'false' }),
      ),
    ).toThrow('PRODUCTION_COOKIE_SAMESITE_NONE_REQUIRES_SECURE');

    expect(() =>
      assertProductionConfiguration(
        productionEnv({ COOKIE_SAME_SITE: 'none', COOKIE_SECURE: 'true' }),
      ),
    ).not.toThrow();
  });
});
