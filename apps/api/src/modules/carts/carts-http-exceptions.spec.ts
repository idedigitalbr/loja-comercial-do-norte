import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { CartsService } from './carts.service';

describe('CartsService HTTP exceptions', () => {
  it('throws BadRequestException INVALID_QUANTITY for non-positive or non-integer quantities', async () => {
    const service = new CartsService({} as never);

    await expect(
      service.addItem('cart-1', { variantId: 'var-1', quantity: 0 }),
    ).rejects.toThrow(BadRequestException);
    await expect(
      service.addItem('cart-1', { variantId: 'var-1', quantity: 0 }),
    ).rejects.toThrow('INVALID_QUANTITY');

    await expect(
      service.updateItem('cart-1', 'item-1', 1.5),
    ).rejects.toThrow(BadRequestException);
  });
});
