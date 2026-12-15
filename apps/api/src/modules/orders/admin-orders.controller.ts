import { Body, Controller, Get, Inject, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { ActorType, OrderStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import { OrdersService } from './orders.service';

class StatusDto {
  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  @IsEnum(OrderStatus)
  status!: OrderStatus;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  reason?: string;
}

@ApiTags('Admin — Pedidos (Legado)')
@ApiAdminProtected(Permissions.ORDERS_UPDATE)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.ORDERS_UPDATE)
@Controller('admin/orders')
export class AdminOrdersController {
  constructor(@Inject(OrdersService) private readonly ordersService: OrdersService) {}

  @Patch(':id/status')
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar status de pedido (admin)' })
  @ApiOkResponse({ description: 'Status atualizado.' })
  @ApiValidationError()
  updateStatus(@Param('id') id: string, @Body() body: StatusDto) {
    return this.ordersService.transition(id, body.status, { actorType: ActorType.USER, reason: body.reason, source: 'ADMIN' });
  }

  @Get()
  @ApiOperation({ summary: 'Listar pedidos para operação (admin)' })
  @ApiOkResponse({ description: 'Lista de pedidos.' })
  list() {
    return this.ordersService.listForOperations();
  }
}
