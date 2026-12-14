import { Body, Controller, Get, Inject, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthenticatedUser } from '../auth/auth.service';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import {
  AdminListUsersQueryDto,
  CreateAdminUserDto,
  UpdateAdminUserDto,
  UpdateAdminUserStatusDto,
} from './users.dto';
import { UsersService } from './users.service';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.SETTINGS_MANAGE)
@Controller('admin/users')
export class AdminUsersController {
  constructor(@Inject(UsersService) private readonly usersService: UsersService) {}

  @Get()
  list(@Query() query: AdminListUsersQueryDto) {
    return this.usersService.listUsers(query);
  }

  @Post()
  create(@Body() body: CreateAdminUserDto) {
    return this.usersService.createUser(body);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: UpdateAdminUserDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.usersService.updateUser(id, body, request.user.id);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() body: UpdateAdminUserStatusDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.usersService.updateUserStatus(id, body, request.user.id);
  }
}
