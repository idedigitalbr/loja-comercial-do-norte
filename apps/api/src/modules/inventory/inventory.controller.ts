import { Body, Controller, Get, Inject, Param, Post, Query, UseGuards } from '@nestjs/common';
import { IsInt, IsString, Length, Max, Min } from 'class-validator';
import { SanitizeText } from '../../common/security/input-sanitization';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { InventoryService } from './inventory.service';

export class AdjustmentDto {
  @IsInt()
  @Min(-2_147_483_648)
  @Max(2_147_483_647)
  quantity!: number;

  @SanitizeText({ multiline: true })
  @IsString()
  @Length(1, 500)
  reason!: string;
}

@UseGuards(SessionGuard, PermissionGuard)
@RequirePermissions(Permissions.INVENTORY_ADJUST)
@Controller('admin/inventory')
export class InventoryController {
  constructor(@Inject(InventoryService) private readonly inventoryService: InventoryService) {}

  @Get()
  list(@Query('search') search?: string) {
    return this.inventoryService.list({ search });
  }

  @Post(':variantId/adjust')
  adjust(@Param('variantId') variantId: string, @Body() body: AdjustmentDto) {
    return this.inventoryService.adjust({ variantId, ...body });
  }
}
