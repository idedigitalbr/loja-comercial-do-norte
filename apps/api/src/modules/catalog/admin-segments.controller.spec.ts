import { Reflector } from '@nestjs/core';
import { RecordStatus } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { PermissionGuard, Permissions } from '../auth/guards/permission.guard';
import { AdminSegmentsController } from './admin-segments.controller';

describe('AdminSegmentsController', () => {
  it('delegates CRUD operations to CatalogService and requires PRODUCTS_WRITE permission', async () => {
    const catalogService = {
      listSegments: vi.fn().mockResolvedValue([{ id: 'seg-1', name: 'Confeitaria' }]),
      getSegmentById: vi.fn().mockResolvedValue({ id: 'seg-1', name: 'Confeitaria' }),
      createSegment: vi.fn().mockResolvedValue({ id: 'seg-2', name: 'Padaria' }),
      updateSegment: vi.fn().mockResolvedValue({ id: 'seg-2', name: 'Padaria Artesanal' }),
      archiveSegment: vi.fn().mockResolvedValue({ id: 'seg-2', status: RecordStatus.ARCHIVED }),
    };

    const controller = new AdminSegmentsController(catalogService as never);

    await expect(controller.list({ status: RecordStatus.ACTIVE })).resolves.toEqual([{ id: 'seg-1', name: 'Confeitaria' }]);
    await expect(controller.getOne('seg-1')).resolves.toEqual({ id: 'seg-1', name: 'Confeitaria' });
    await expect(controller.create({ name: 'Padaria' })).resolves.toEqual({ id: 'seg-2', name: 'Padaria' });
    await expect(controller.update('seg-2', { name: 'Padaria Artesanal' })).resolves.toEqual({
      id: 'seg-2',
      name: 'Padaria Artesanal',
    });
    await expect(controller.remove('seg-2')).resolves.toEqual({ id: 'seg-2', status: RecordStatus.ARCHIVED });

    const guard = new PermissionGuard(new Reflector());
    const allowed = guard.canActivate({
      getHandler: () => controller.list,
      getClass: () => AdminSegmentsController,
      switchToHttp: () => ({ getRequest: () => ({ user: { permissions: [Permissions.PRODUCTS_WRITE] } }) }),
    } as never);
    expect(allowed).toBe(true);

    expect(() =>
      guard.canActivate({
        getHandler: () => controller.list,
        getClass: () => AdminSegmentsController,
        switchToHttp: () => ({ getRequest: () => ({ user: { permissions: [] } }) }),
      } as never),
    ).toThrow('INSUFFICIENT_PERMISSIONS');
  });
});
