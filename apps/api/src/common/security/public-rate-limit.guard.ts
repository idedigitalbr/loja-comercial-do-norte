import { CanActivate, ExecutionContext, HttpException, HttpStatus, Inject, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { resolveClientIp } from './client-ip';
import { getRateLimitStore, resetMemoryRateLimit, type RateLimitStore } from './rate-limit.store';

/**
 * Rate limit para endpoints públicos (login, cadastro, busca, cotação...).
 *
 * O store usa Redis quando REDIS_URL está configurada e cai automaticamente
 * para memória do processo se o Redis estiver ausente ou indisponível. O IP é
 * sempre o resolvido pelo Express via `trust proxy`; X-Forwarded-For não é
 * interpretado manualmente para não permitir spoofing pelo cliente.
 */
export const PUBLIC_RATE_LIMIT = 'public_rate_limit';

export type PublicRateLimitOptions = { limit: number; windowMs: number };

export const PublicRateLimit = (options: PublicRateLimitOptions) => SetMetadata(PUBLIC_RATE_LIMIT, options);

/** Mantido para testes existentes. */
export function resetPublicRateLimit(): void {
  resetMemoryRateLimit();
}

@Injectable()
export class PublicRateLimitGuard implements CanActivate {
  private readonly store: RateLimitStore;

  constructor(@Inject(Reflector) private readonly reflector: Reflector) {
    this.store = getRateLimitStore();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const options = this.reflector.getAllAndOverride<PublicRateLimitOptions>(PUBLIC_RATE_LIMIT, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!options) return true;

    const http = context.switchToHttp();
    const request = http.getRequest<{
      ip?: string;
      socket?: { remoteAddress?: string };
      method?: string;
      route?: { path?: string };
    }>();
    const clientIp = resolveClientIp(request);
    const key = `${request.method ?? 'GET'}:${request.route?.path ?? 'unknown'}:${clientIp}`;
    const bucket = await this.store.increment(key, options.windowMs);

    if (bucket.count > options.limit) {
      const response = http.getResponse<{ setHeader?: (name: string, value: string) => void }>();
      const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - Date.now()) / 1_000));
      response.setHeader?.('Retry-After', String(retryAfterSeconds));
      throw new HttpException(
        { code: 'RATE_LIMITED', message: 'Muitas solicitações em sequência. Aguarde alguns instantes.' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }
}

