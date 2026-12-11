import { afterEach, describe, expect, it, vi } from 'vitest';
import { guestCookieOptions, resolveSameSite, resolveSecureCookies, sessionCookieOptions } from './cookie-options';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('cookie-options', () => {
  it('usa SameSite=Lax e Secure em produção própria', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL', '');
    vi.stubEnv('COOKIE_SAME_SITE', '');
    const options = sessionCookieOptions();
    expect(options.sameSite).toBe('lax');
    expect(options.secure).toBe(true);
    expect(options.httpOnly).toBe(true);
    expect(options.path).toBe('/');
  });

  it('preserva SameSite=None seguro durante a transição na Vercel', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('COOKIE_SAME_SITE', '');
    expect(resolveSameSite()).toBe('none');
    expect(sessionCookieOptions().secure).toBe(true);
  });

  it('permite override explícito e nunca aceita None sem Secure', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('COOKIE_SAME_SITE', 'none');
    vi.stubEnv('COOKIE_SECURE', '');
    expect(resolveSecureCookies('none')).toBe(true);

    vi.stubEnv('COOKIE_SECURE', 'false');
    expect(resolveSecureCookies('none')).toBe(false);
  });

  it('aplica domínio configurado e mantém host-only por padrão', () => {
    vi.stubEnv('COOKIE_DOMAIN', '.comercialdonorte.com.br');
    expect(sessionCookieOptions().domain).toBe('.comercialdonorte.com.br');

    vi.stubEnv('COOKIE_DOMAIN', '');
    expect(sessionCookieOptions().domain).toBeUndefined();
  });

  it('mantém o cookie de carrinho assinado', () => {
    expect(guestCookieOptions().signed).toBe(true);
  });
});
