import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { QuoteStatus } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { QuoteStatusDto } from './admin-quotes.controller';

describe('QuoteStatusDto', () => {
  it('normalizes control characters and whitespace in the optional reason', () => {
    const dto = plainToInstance(QuoteStatusDto, {
      status: QuoteStatus.REQUESTED,
      reason: '  Primeiro\r\nSegundo\u0007  ',
    });

    expect(dto.reason).toBe('Primeiro\nSegundo');
    expect(validateSync(dto)).toEqual([]);
  });

  it('converts an empty reason to undefined', () => {
    const dto = plainToInstance(QuoteStatusDto, {
      status: QuoteStatus.REQUESTED,
      reason: '  \r\n ',
    });

    expect(dto.reason).toBeUndefined();
    expect(validateSync(dto)).toEqual([]);
  });
});
