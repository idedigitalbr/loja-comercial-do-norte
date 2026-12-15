import { Body, Controller, Get, Inject, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiQuery, ApiTags } from '@nestjs/swagger';
import { IsInt, IsString, Length, Max, Min } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import { InventoryService } from './inventory.service';

export class AdjustmentDto {
  @ApiProperty({ type: Number, minimum: -2147483648, maximum: 2147483647 })
  @IsInt()
  @Min(-2_147_483_648)
  @Max(2_147_483_647)
  quantity!: number;

  @ApiProperty({ type: String, minLength: 1, maxLength: 500 })
  @SanitizeText({ multiline: true })
  @IsString()
  @Length(1, 500)
  reason!: string;
}

@ApiTags('Admin — Estoque')
@ApiAdminProtected(Permissions.INVENTORY_ADJUST)
@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.INVENTORY_ADJUST)
@Controller('admin/inventory')
export class InventoryController {
  constructor(@Inject(InventoryService) private readonly inventoryService: InventoryService) {}

  @Get()
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiOperation({ summary: 'Listar saldos de estoque por variante' })
  @ApiOkResponse({ description: 'Lista de itens em estoque.' })
  list(@Query('search') search?: string) {
    return this.inventoryService.list({ search });
  }

  @Post(':variantId/adjust')
  @ApiParam({ name: 'variantId', type: String })
  @ApiOperation({ summary: 'Registrar ajuste manual de estoque' })
  @ApiCreatedResponse({ description: 'Ajuste aplicado.' })
  @ApiValidationError()
  adjust(@Param('variantId') variantId: string, @Body() body: AdjustmentDto) {
    return this.inventoryService.adjust({ variantId, ...body });
  }
}
