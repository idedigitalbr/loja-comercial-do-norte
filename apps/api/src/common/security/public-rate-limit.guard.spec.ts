import { ExecutionContext, HttpException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PublicRateLimitGuard, resetPublicRateLimit, type PublicRateLimitOptions } from './public-rate-limit.guard';

const setHeader = (name: string, value: string) => {
  headers[name] = value;
};
let headers: Record<string, string> = {};

function contextFor(ip: string, path = '/quotes', forwardedFor?: string): ExecutionContext {
  return {
    getHandler: () => function handler() {},
    getClass: () => class {},
    switchToHttp: () => ({
      getRequest: () => ({
        ip,
        method: 'POST',
        route: { path },
        headers: forwardedFor ? { 'x-forwarded-for': forwardedFor } : {},
      }),
      getResponse: () => ({ setHeader }),
    }),
  } as unknown as ExecutionContext;
}

function guardWith(options: PublicRateLimitOptions | undefined) {
  return new PublicRateLimitGuard({
    get: () => options,
    getAllAndOverride: () => options,
  } as unknown as Reflector);
}

describe('PublicRateLimitGuard', () => {
  beforeEach(() => {
    resetPublicRateLimit();
    headers = {};
  });
  afterEach(() => resetPublicRateLimit());

  it('libera quando a rota não define limite', async () => {
    const guard = guardWith(undefined);
    await expect(guard.canActivate(contextFor('1.1.1.1'))).resolves.toBe(true);
  });

  it('bloqueia depois do limite na mesma janela e informa Retry-After', async () => {
    const guard = guardWith({ limit: 2, windowMs: 60_000 });
    await expect(guard.canActivate(contextFor('1.1.1.1'))).resolves.toBe(true);
    await expect(guard.canActivate(contextFor('1.1.1.1'))).resolves.toBe(true);
    await expect(guard.canActivate(contextFor('1.1.1.1'))).rejects.toBeInstanceOf(HttpException);
    expect(Number(headers['Retry-After'])).toBeGreaterThan(0);
  });

  it('isola o contador por IP', async () => {
    const guard = guardWith({ limit: 1, windowMs: 60_000 });
    await expect(guard.canActivate(contextFor('1.1.1.1'))).resolves.toBe(true);
    await expect(guard.canActivate(contextFor('2.2.2.2'))).resolves.toBe(true);
  });

  it('ignora X-Forwarded-For forjado pelo cliente', async () => {
    const guard = guardWith({ limit: 1, windowMs: 60_000 });
    await expect(guard.canActivate(contextFor('1.1.1.1', '/quotes', '9.9.9.9'))).resolves.toBe(true);
    await expect(guard.canActivate(contextFor('1.1.1.1', '/quotes', '8.8.8.8'))).rejects.toBeInstanceOf(HttpException);
  });

  it('reabre a janela após o tempo configurado', async () => {
    const guard = guardWith({ limit: 1, windowMs: 1000 });
    await expect(guard.canActivate(contextFor('1.1.1.1'))).resolves.toBe(true);
    await expect(guard.canActivate(contextFor('1.1.1.1'))).rejects.toBeInstanceOf(HttpException);

    resetPublicRateLimit();
    await expect(guard.canActivate(contextFor('1.1.1.1'))).resolves.toBe(true);
  });
});
