import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { PrepareCheckoutDto } from '../../modules/checkout/checkout.controller';
import { AdjustmentDto } from '../../modules/inventory/inventory.controller';
import { ExportDto } from '../../modules/reports/reports.controller';
import { CouponDto } from '../../modules/promotions/admin-promotions.controller';
import { ReserveTrainingDto } from '../../modules/trainings/trainings.controller';

describe('API input boundaries for less common and feature-flagged forms', () => {
  it('validates nested checkout address fields and rejects unknown keys', async () => {
    const dto = plainToInstance(PrepareCheckoutDto, {
      cartId: 'cart-123',
      contactEmail: 'cliente@example.com',
      shippingAddress: { city: 'x'.repeat(121), unexpected: 'value' },
    });

    const errors = await validate(dto, { whitelist: true, forbidNonWhitelisted: true });
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.find((error) => error.property === 'shippingAddress')?.children?.length).toBeGreaterThan(0);
  });

  it('keeps supported wildcard email restrictions and rejects malformed patterns', async () => {
    const valid = plainToInstance(CouponDto, { code: 'VIP20', emailPatterns: ['*@gmail.com'] });
    const invalid = plainToInstance(CouponDto, { code: 'VIP20', emailPatterns: ['<script>@gmail.com'] });

    await expect(validate(valid)).resolves.toHaveLength(0);
    expect((await validate(invalid)).length).toBeGreaterThan(0);
  });

  it('limits collection sizes and identifier lengths for coupon rules', async () => {
    const oversized = plainToInstance(CouponDto, {
      code: 'VIP20',
      productIds: Array.from({ length: 501 }, (_, index) => `product-${index}`),
    });
    const oversizedId = plainToInstance(CouponDto, { code: 'VIP20', productIds: ['x'.repeat(192)] });

    expect((await validate(oversized)).length).toBeGreaterThan(0);
    expect((await validate(oversizedId)).length).toBeGreaterThan(0);
  });

  it('bounds training enrollment fields to the database columns', async () => {
    const dto = plainToInstance(ReserveTrainingDto, {
      orderId: 'order-1',
      participantName: 'x'.repeat(161),
      participantEmail: 'cliente@example.com',
      participantPhone: '11999999999',
    });

    expect((await validate(dto)).length).toBeGreaterThan(0);
  });

  it('bounds inventory reasons and report export type strings', async () => {
    const inventory = plainToInstance(AdjustmentDto, { quantity: 1, reason: 'x'.repeat(501) });
    const report = plainToInstance(ExportDto, { type: 'x'.repeat(81), filters: {} });

    expect((await validate(inventory)).length).toBeGreaterThan(0);
    expect((await validate(report)).length).toBeGreaterThan(0);
  });
});
