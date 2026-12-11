import type { CookieOptions } from 'express';

export type CookieSameSite = 'lax' | 'strict' | 'none';

function explicitSameSite(): CookieSameSite | undefined {
  const value = process.env.COOKIE_SAME_SITE?.trim().toLowerCase();
  return value === 'lax' || value === 'strict' || value === 'none' ? value : undefined;
}

/**
 * Em produção própria (Cloudflare → Caddy → apps no mesmo domínio) o padrão é
 * SameSite=Lax com cookie host-only. SameSite=None continua disponível apenas
 * para o período de transição na Vercel ou para domínios comprovadamente
 * cross-site, via COOKIE_SAME_SITE=none.
 */
export function resolveSameSite(): CookieSameSite {
  const explicit = explicitSameSite();
  if (explicit) return explicit;
  if (process.env.VERCEL === '1') return 'none';
  return 'lax';
}

export function resolveSecureCookies(sameSite: CookieSameSite): boolean {
  const explicit = process.env.COOKIE_SECURE?.trim().toLowerCase();
  if (explicit === 'true') return true;
  if (explicit === 'false') return false;
  if (sameSite === 'none') return true;
  return process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
}

export function sessionCookieOptions(): CookieOptions {
  const sameSite = resolveSameSite();
  const domain = process.env.COOKIE_DOMAIN?.trim();
  return {
    httpOnly: true,
    secure: resolveSecureCookies(sameSite),
    sameSite,
    path: '/',
    ...(domain ? { domain } : {}),
  };
}

export function guestCookieOptions(): CookieOptions {
  return { ...sessionCookieOptions(), signed: true };
}
