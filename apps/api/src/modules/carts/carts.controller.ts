import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import type { Request, Response } from 'express';
import { guestCookieOptions } from '../../common/security/cookie-options';
import { AuthenticatedUser } from '../auth/auth.service';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAuthRequired, ApiValidationError } from '../docs/openapi.dto';
import { CartsService } from './carts.service';

class CartItemDto {
  @ApiProperty({ type: String, maxLength: 80 })
  @IsString()
  @MaxLength(80)
  variantId!: string;

  @ApiProperty({ type: Number, minimum: 1, maximum: 999 })
  @IsInt()
  @Min(1)
  @Max(999)
  quantity!: number;

  @ApiPropertyOptional({ type: Number, minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  clientPriceCents?: number;
}

class QuantityDto {
  @ApiProperty({ type: Number, minimum: 1, maximum: 999 })
  @IsInt()
  @Min(1)
  @Max(999)
  quantity!: number;
}

@ApiTags('Legado — Carrinho')
@Controller('carts')
export class CartsController {
  constructor(@Inject(CartsService) private readonly cartsService: CartsService) {}

  @Post()
  @ApiOperation({ summary: 'Criar carrinho anônimo (módulo legado)' })
  @ApiCreatedResponse({ description: 'Carrinho criado e cookie `je_cart` emitido.' })
  async create(@Res({ passthrough: true }) response: Response) {
    const cart = await this.cartsService.createAnonymousCart();
    response.cookie('je_cart', cart.anonymousToken, guestCookieOptions());
    return { publicId: cart.publicId };
  }

  @Get(':publicId')
  @ApiParam({ name: 'publicId', type: String })
  @ApiOperation({ summary: 'Obter carrinho por publicId' })
  @ApiOkResponse({ description: 'Itens do carrinho.' })
  get(@Param('publicId') publicId: string) {
    return this.cartsService.getByPublicId(publicId);
  }

  @Post(':publicId/items')
  @ApiParam({ name: 'publicId', type: String })
  @ApiOperation({ summary: 'Adicionar item ao carrinho' })
  @ApiCreatedResponse({ description: 'Item adicionado.' })
  @ApiValidationError()
  async addItem(@Param('publicId') publicId: string, @Body() body: CartItemDto) {
    const cart = await this.cartsService.getByPublicId(publicId);
    return this.cartsService.addItem({ cartId: cart.id, ...body });
  }

  @Patch(':publicId/items/:variantId')
  @ApiParam({ name: 'publicId', type: String })
  @ApiParam({ name: 'variantId', type: String })
  @ApiOperation({ summary: 'Atualizar quantidade de item no carrinho' })
  @ApiOkResponse({ description: 'Quantidade atualizada.' })
  @ApiValidationError()
  async updateItem(@Param('publicId') publicId: string, @Param('variantId') variantId: string, @Body() body: QuantityDto) {
    const cart = await this.cartsService.getByPublicId(publicId);
    return this.cartsService.updateItem(cart.id, variantId, body.quantity);
  }

  @Delete(':publicId/items/:variantId')
  @ApiParam({ name: 'publicId', type: String })
  @ApiParam({ name: 'variantId', type: String })
  @ApiOperation({ summary: 'Remover item do carrinho' })
  @ApiOkResponse({ description: 'Item removido.' })
  async removeItem(@Param('publicId') publicId: string, @Param('variantId') variantId: string) {
    const cart = await this.cartsService.getByPublicId(publicId);
    return this.cartsService.removeItem(cart.id, variantId);
  }

  @UseGuards(SessionGuard)
  @Post(':publicId/merge')
  @ApiAuthRequired()
  @ApiParam({ name: 'publicId', type: String })
  @ApiOperation({ summary: 'Mesclar carrinho anônimo após login' })
  @ApiCreatedResponse({ description: 'Carrinho mesclado ao usuário autenticado.' })
  async merge(@Param('publicId') publicId: string, @Req() request: Request & { user: AuthenticatedUser }) {
    const cart = await this.cartsService.getByPublicId(publicId);
    return this.cartsService.mergeAfterLogin(cart.id, request.user.id);
  }
}
