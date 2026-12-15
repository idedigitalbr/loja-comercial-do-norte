import { Body, Controller, Get, Inject, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength } from 'class-validator';
import type { Request } from 'express';
import { AuthenticatedUser } from '../auth/auth.service';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAuthRequired, ApiValidationError } from '../docs/openapi.dto';
import { OrdersService } from './orders.service';

class CreateOrderDto {
  @ApiProperty({ type: String, maxLength: 80 })
  @IsString()
  @MaxLength(80)
  cartId!: string;

  @ApiProperty({ type: String, format: 'email', maxLength: 191 })
  @IsEmail()
  @MaxLength(191)
  contactEmail!: string;
}

@ApiTags('Legado — Pedidos')
@ApiAuthRequired()
@Controller('orders')
export class OrdersController {
  constructor(@Inject(OrdersService) private readonly ordersService: OrdersService) {}

  @UseGuards(SessionGuard)
  @Post()
  @ApiOperation({ summary: 'Criar pedido a partir do carrinho (módulo legado)' })
  @ApiCreatedResponse({ description: 'Pedido criado.' })
  @ApiValidationError()
  create(@Body() body: CreateOrderDto, @Req() request: Request & { user: AuthenticatedUser }) {
    return this.ordersService.createFromCart({ ...body, userId: request.user.id });
  }

  @UseGuards(SessionGuard)
  @Get(':publicId')
  @ApiParam({ name: 'publicId', type: String })
  @ApiOperation({ summary: 'Detalhar pedido do usuário' })
  @ApiOkResponse({ description: 'Detalhes do pedido.' })
  get(@Param('publicId') publicId: string, @Req() request: Request & { user: AuthenticatedUser }) {
    return this.ordersService.getForUser(publicId, request.user.id);
  }

  @UseGuards(SessionGuard)
  @Get()
  @ApiOperation({ summary: 'Listar pedidos do usuário' })
  @ApiOkResponse({ description: 'Lista de pedidos.' })
  list(@Req() request: Request & { user: AuthenticatedUser }) {
    return this.ordersService.listForUser(request.user.id);
  }
}
