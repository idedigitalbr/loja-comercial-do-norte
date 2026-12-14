import { createHmac, timingSafeEqual } from 'node:crypto';

const QUOTE_ACCESS_TTL_SECONDS = 30 * 24 * 60 * 60;

function signingSecret(): string | null {
  const quoteSecret = process.env.QUOTE_ACCESS_SECRET;
  if (quoteSecret) return quoteSecret.length >= 32 ? quoteSecret : null;

  // COOKIE_SECRET is accepted by EnvironmentSchema at 16+ characters.
  const cookieSecret = process.env.COOKIE_SECRET;
  return cookieSecret && cookieSecret.length >= 16 ? cookieSecret : null;
}

function signature(payload: string, secret: string): Buffer {
  return createHmac('sha256', secret).update(`quote-access:v1:${payload}`).digest();
}

export function signQuoteAccessToken(publicId: string, now = Date.now()): string | null {
  const secret = signingSecret();
  if (!secret || !publicId) return null;
  const payload = Buffer.from(
    JSON.stringify({ sub: publicId, exp: Math.floor(now / 1000) + QUOTE_ACCESS_TTL_SECONDS }),
  ).toString('base64url');
  return `${payload}.${signature(payload, secret).toString('base64url')}`;
}

export function verifyQuoteAccessToken(
  token: string | undefined,
  publicId: string,
  now = Date.now(),
): boolean {
  const secret = signingSecret();
  if (!secret || !token || !publicId || token.length > 1024) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, suppliedSignature] = parts;
  let parsed: unknown;
  let decodedSignature: Buffer;
  try {
    parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    decodedSignature = Buffer.from(suppliedSignature, 'base64url');
  } catch {
    return false;
  }
  const expectedSignature = signature(payload, secret);
  if (
    decodedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(decodedSignature, expectedSignature)
  ) {
    return false;
  }
  if (!parsed || typeof parsed !== 'object') return false;
  const claims = parsed as { sub?: unknown; exp?: unknown };
  const nowSeconds = Math.floor(now / 1000);
  return (
    claims.sub === publicId &&
    typeof claims.exp === 'number' &&
    Number.isInteger(claims.exp) &&
    claims.exp > nowSeconds &&
    claims.exp <= nowSeconds + QUOTE_ACCESS_TTL_SECONDS
  );
}

export const QUOTE_ACCESS_TTL_SECONDS_FOR_TESTS = QUOTE_ACCESS_TTL_SECONDS;
