import argon2 from 'argon2';
import { BadRequestException } from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { UsersService } from './users.service';

describe('UsersService', () => {
  it('creates an admin user with Argon2id hash and assigned roles', async () => {
    const prisma = {
      role: {
        findMany: vi.fn().mockResolvedValue([{ id: 'role-admin', name: 'ADMIN' }]),
      },
      user: {
        create: vi.fn().mockImplementation(async ({ data }: { data: { email: string; passwordHash: string } }) => ({
          id: 'user-2',
          publicId: 'pub-2',
          email: data.email,
          status: UserStatus.ACTIVE,
          createdAt: new Date(),
          updatedAt: new Date(),
          profile: { firstName: 'Ana', lastName: 'Costa', phone: null },
          roles: [
            {
              role: {
                id: 'role-admin',
                name: 'ADMIN',
                permissions: [{ permission: { code: 'settings.manage', description: null } }],
              },
            },
          ],
        })),
      },
    };

    const service = new UsersService(prisma as never);
    const created = await service.createUser({
      email: 'Ana@ComercialDoNorte.com.br',
      password: 'StrongPassword123!',
      firstName: 'Ana',
      lastName: 'Costa',
    });

    expect(created.email).toBe('ana@comercialdonorte.com.br');
    expect(created.roles).toEqual(['ADMIN']);
    expect(created.permissions).toEqual(['settings.manage']);
    const createCall = prisma.user.create.mock.calls[0]?.[0] as { data: { passwordHash: string } };
    expect(await argon2.verify(createCall.data.passwordHash, 'StrongPassword123!')).toBe(true);
  });

  it('prevents blocking self or the last active ADMIN', async () => {
    const adminUser = {
      id: 'admin-1',
      publicId: 'pub-admin-1',
      email: 'admin@comercialdonorte.com.br',
      status: UserStatus.ACTIVE,
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: { firstName: 'Admin', lastName: 'Master', phone: null },
      roles: [{ role: { id: 'role-admin', name: 'ADMIN', permissions: [] } }],
    };

    const prisma = {
      user: {
        findFirst: vi.fn().mockResolvedValue(adminUser),
        count: vi.fn().mockResolvedValue(0),
      },
    };

    const service = new UsersService(prisma as never);

    await expect(
      service.updateUserStatus('admin-1', { status: UserStatus.BLOCKED }, 'admin-1'),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.updateUserStatus('admin-1', { status: UserStatus.BLOCKED }, 'other-admin'),
    ).rejects.toThrow('CANNOT_BLOCK_LAST_ACTIVE_ADMIN');
  });

  it('prevents demoting self or removing the last active ADMIN role', async () => {
    const adminUser = {
      id: 'admin-1',
      publicId: 'pub-admin-1',
      email: 'admin@comercialdonorte.com.br',
      status: UserStatus.ACTIVE,
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: { firstName: 'Admin', lastName: 'Master', phone: null },
      roles: [{ role: { id: 'role-admin', name: 'ADMIN', permissions: [] } }],
    };

    const prisma = {
      role: {
        findMany: vi.fn().mockResolvedValue([{ id: 'role-editor', name: 'EDITOR' }]),
      },
      user: {
        findFirst: vi.fn().mockResolvedValue(adminUser),
        count: vi.fn().mockResolvedValue(0),
      },
    };

    const service = new UsersService(prisma as never);

    await expect(
      service.updateUser('admin-1', { roles: ['EDITOR'] }, 'admin-1'),
    ).rejects.toThrow('CANNOT_DEMOTE_SELF');

    await expect(
      service.updateUser('admin-1', { roles: ['EDITOR'] }, 'other-admin'),
    ).rejects.toThrow('CANNOT_REMOVE_LAST_ACTIVE_ADMIN');
  });
});
