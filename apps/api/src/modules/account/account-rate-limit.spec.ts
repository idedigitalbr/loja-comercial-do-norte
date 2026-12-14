import { describe, expect, it } from 'vitest';
import { AccountController } from './account.controller';
import { PUBLIC_RATE_LIMIT } from '../../common/security/public-rate-limit.guard';

describe('AccountController password rate limit', () => {
  it('applies a dedicated limit of five password changes per minute', () => {
    const metadata = Reflect.getMetadata(PUBLIC_RATE_LIMIT, AccountController.prototype.password);
    expect(metadata).toEqual({ limit: 5, windowMs: 60_000 });
  });
});
