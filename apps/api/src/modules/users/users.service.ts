import argon2 from 'argon2';
import { Prisma, UserStatus } from '@prisma/client';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import {
  AdminListUsersQueryDto,
  CreateAdminUserDto,
  UpdateAdminUserDto,
  UpdateAdminUserStatusDto,
} from './users.dto';

const adminUserSelect = {
  id: true,
  publicId: true,
  email: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  profile: {
    select: {
      firstName: true,
      lastName: true,
      phone: true,
    },
  },
  roles: {
    select: {
      role: {
        select: {
          id: true,
          name: true,
          permissions: {
            select: {
              permission: {
                select: {
                  code: true,
                  description: true,
                },
              },
            },
          },
        },
      },
    },
  },
} as const;

type AdminUserRecord = Prisma.UserGetPayload<{ select: typeof adminUserSelect }>;

function serializeUser(user: AdminUserRecord) {
  const roles = [...new Set(user.roles.map(({ role }) => role.name))];
  const permissions = [
    ...new Set(
      user.roles.flatMap(({ role }) =>
        role.permissions.map(({ permission }) => permission.code),
      ),
    ),
  ];
  return {
    id: user.id,
    publicId: user.publicId,
    email: user.email,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    profile: user.profile,
    roles,
    permissions,
  };
}

@Injectable()
export class UsersService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async listUsers(query: AdminListUsersQueryDto = {}) {
    const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1);
    const pageSize = Math.min(50, Math.max(1, Number.parseInt(query.pageSize ?? '20', 10) || 20));
    const search = query.search?.trim();

    const where: Prisma.UserWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.role ? { roles: { some: { role: { name: query.role } } } } : {}),
      ...(search
        ? {
            OR: [
              { email: { contains: search, mode: 'insensitive' } },
              { profile: { firstName: { contains: search, mode: 'insensitive' } } },
              { profile: { lastName: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [total, users, availableRoles] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: adminUserSelect,
      }),
      this.prisma.role.findMany({
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          permissions: {
            select: {
              permission: {
                select: {
                  code: true,
                  description: true,
                },
              },
            },
          },
        },
      }),
    ]);

    return {
      items: users.map(serializeUser),
      total,
      page,
      pageSize,
      pageCount: Math.ceil(total / pageSize),
      availableRoles: availableRoles.map((role) => ({
        id: role.id,
        name: role.name,
        permissions: role.permissions.map(({ permission }) => permission.code),
      })),
    };
  }

  async createUser(input: CreateAdminUserDto) {
    const email = input.email.trim().toLowerCase();
    const roleNames = input.roles?.length
      ? [...new Set(input.roles.map((role) => role.trim()).filter(Boolean))]
      : ['ADMIN'];
    const roles = await this.resolveRoles(roleNames);
    const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id });

    try {
      const created = await this.prisma.user.create({
        data: {
          email,
          passwordHash,
          status: input.status ?? UserStatus.ACTIVE,
          profile: {
            create: {
              firstName: input.firstName.trim(),
              lastName: input.lastName.trim(),
              phone: input.phone?.trim() || null,
            },
          },
          roles: {
            create: roles.map((role) => ({ roleId: role.id })),
          },
        },
        select: adminUserSelect,
      });
      return serializeUser(created);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('EMAIL_ALREADY_REGISTERED');
      }
      throw error;
    }
  }

  async updateUser(id: string, input: UpdateAdminUserDto, actorUserId: string) {
    const target = await this.findTargetUser(id);
    const currentRoles = target.roles.map(({ role }) => role.name);
    const isCurrentlyAdmin = currentRoles.includes('ADMIN');

    let nextRoles: Array<{ id: string; name: string }> | null = null;
    if (input.roles !== undefined) {
      const normalizedNames = [...new Set(input.roles.map((role) => role.trim()).filter(Boolean))];
      nextRoles = await this.resolveRoles(normalizedNames);
      const willRemainAdmin = normalizedNames.includes('ADMIN');

      if (isCurrentlyAdmin && !willRemainAdmin) {
        if (target.id === actorUserId) {
          throw new BadRequestException('CANNOT_DEMOTE_SELF');
        }
        if (target.status === UserStatus.ACTIVE) {
          await this.assertNotLastActiveAdmin(target.id, 'CANNOT_REMOVE_LAST_ACTIVE_ADMIN');
        }
      }
    }

    const passwordHash = input.password
      ? await argon2.hash(input.password, { type: argon2.argon2id })
      : undefined;

    const updated = await this.prisma.$transaction(async (transaction) => {
      if (nextRoles) {
        await transaction.userRole.deleteMany({ where: { userId: target.id } });
        if (nextRoles.length > 0) {
          await transaction.userRole.createMany({
            data: nextRoles.map((role) => ({ userId: target.id, roleId: role.id })),
          });
        }
      }

      if (passwordHash) {
        await transaction.session.updateMany({
          where: { userId: target.id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      const hasProfileChange =
        input.firstName !== undefined || input.lastName !== undefined || input.phone !== undefined;

      return transaction.user.update({
        where: { id: target.id },
        data: {
          ...(passwordHash ? { passwordHash } : {}),
          ...(hasProfileChange
            ? {
                profile: {
                  upsert: {
                    create: {
                      firstName: input.firstName?.trim() || target.profile?.firstName || '',
                      lastName: input.lastName?.trim() || target.profile?.lastName || '',
                      phone: input.phone !== undefined ? input.phone?.trim() || null : target.profile?.phone ?? null,
                    },
                    update: {
                      ...(input.firstName !== undefined ? { firstName: input.firstName.trim() } : {}),
                      ...(input.lastName !== undefined ? { lastName: input.lastName.trim() } : {}),
                      ...(input.phone !== undefined ? { phone: input.phone?.trim() || null } : {}),
                    },
                  },
                },
              }
            : {}),
        },
        select: adminUserSelect,
      });
    });

    return serializeUser(updated);
  }

  async updateUserStatus(id: string, input: UpdateAdminUserStatusDto, actorUserId: string) {
    const target = await this.findTargetUser(id);
    const isAdmin = target.roles.some(({ role }) => role.name === 'ADMIN');

    if (input.status !== UserStatus.ACTIVE) {
      if (target.id === actorUserId) {
        throw new BadRequestException('CANNOT_BLOCK_SELF');
      }
      if (isAdmin && target.status === UserStatus.ACTIVE) {
        await this.assertNotLastActiveAdmin(target.id, 'CANNOT_BLOCK_LAST_ACTIVE_ADMIN');
      }
    }

    const updated = await this.prisma.$transaction(async (transaction) => {
      if (input.status !== UserStatus.ACTIVE) {
        await transaction.session.updateMany({
          where: { userId: target.id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
      return transaction.user.update({
        where: { id: target.id },
        data: { status: input.status },
        select: adminUserSelect,
      });
    });

    return serializeUser(updated);
  }

  private async findTargetUser(id: string) {
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ id }, { publicId: id }] },
      select: adminUserSelect,
    });
    if (!user) throw new NotFoundException('USER_NOT_FOUND');
    return user;
  }

  private async resolveRoles(roleNames: string[]) {
    if (roleNames.length === 0) return [];
    const roles = await this.prisma.role.findMany({
      where: { name: { in: roleNames } },
      select: { id: true, name: true },
    });
    if (roles.length !== roleNames.length) {
      throw new BadRequestException('ROLE_NOT_FOUND');
    }
    return roles;
  }

  private async assertNotLastActiveAdmin(targetUserId: string, errorCode: string) {
    const activeAdmins = await this.prisma.user.count({
      where: {
        status: UserStatus.ACTIVE,
        id: { not: targetUserId },
        roles: { some: { role: { name: 'ADMIN' } } },
      },
    });
    if (activeAdmins < 1) {
      throw new BadRequestException(errorCode);
    }
  }
}
