import { Body, Controller, Get, Inject, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthenticatedUser } from '../auth/auth.service';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import {
  AdminListUsersQueryDto,
  CreateAdminUserDto,
  UpdateAdminUserDto,
  UpdateAdminUserStatusDto,
} from './users.dto';
import { UsersService } from './users.service';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

@ApiTags('Admin — Usuários')
@ApiAdminProtected(Permissions.SETTINGS_MANAGE)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.SETTINGS_MANAGE)
@Controller('admin/users')
export class AdminUsersController {
  constructor(@Inject(UsersService) private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Listar usuários e papéis (admin)' })
  @ApiOkResponse({ description: 'Lista paginada de usuários.' })
  list(@Query() query: AdminListUsersQueryDto) {
    return this.usersService.listUsers(query);
  }

  @Post()
  @ApiOperation({ summary: 'Criar usuário administrativo ou cliente' })
  @ApiCreatedResponse({ description: 'Usuário criado.' })
  @ApiValidationError()
  create(@Body() body: CreateAdminUserDto) {
    return this.usersService.createUser(body);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar dados/papéis do usuário' })
  @ApiOkResponse({ description: 'Usuário atualizado.' })
  @ApiValidationError()
  update(
    @Param('id') id: string,
    @Body() body: UpdateAdminUserDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.usersService.updateUser(id, body, request.user.id);
  }

  @Patch(':id/status')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Alterar status do usuário (ACTIVE / INACTIVE / SUSPENDED)' })
  @ApiOkResponse({ description: 'Status atualizado.' })
  @ApiValidationError()
  updateStatus(
    @Param('id') id: string,
    @Body() body: UpdateAdminUserStatusDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.usersService.updateUserStatus(id, body, request.user.id);
  }
}
