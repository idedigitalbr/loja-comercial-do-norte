import { Controller, Get, Inject, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected } from '../docs/openapi.dto';
import { CustomersService } from './customers.service';

@ApiTags('Admin — Clientes')
@ApiAdminProtected(Permissions.ORDERS_UPDATE)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.ORDERS_UPDATE)
@Controller('admin/customers')
export class CustomersController {
  constructor(@Inject(CustomersService) private readonly customersService: CustomersService) {}

  @Get()
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiOperation({ summary: 'Listar clientes (admin)' })
  @ApiOkResponse({ description: 'Lista de clientes.' })
  list(@Query('search') search?: string) {
    return this.customersService.list({ search });
  }

  @Get(':publicId')
  @ApiParam({ name: 'publicId', type: String })
  @ApiOperation({ summary: 'Visão 360 do cliente por publicId' })
  @ApiOkResponse({ description: 'Histórico e dados do cliente.' })
  get360(@Param('publicId') publicId: string) {
    return this.customersService.get360ByPublicId(publicId);
  }
}
