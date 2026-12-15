import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthenticatedUser } from '../auth/auth.service';
import { SessionGuard } from '../auth/guards/session.guard';
import { sessionCookieOptions } from '../../common/security/cookie-options';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { ApiAuthRequired, ApiRateLimited, ApiValidationError } from '../docs/openapi.dto';
import { AccountService } from './account.service';
import { AddFavoriteDto, AccountOrdersQueryDto, AnonymizeAccountDto, ChangePasswordDto, CreateAddressDto, UpdateAddressDto, UpdateConsentDto, UpdateProfileDto } from './account.dto';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

@ApiTags('Conta do Usuário')
@ApiAuthRequired()
@UseGuards(SessionGuard)
@Controller('account')
export class AccountController {
  constructor(@Inject(AccountService) private readonly accountService: AccountService) {}

  @Get()
  @ApiOperation({ summary: 'Resumo da conta do usuário autenticado' })
  @ApiOkResponse({ description: 'Dados de perfil, consentimento e resumos da conta.' })
  summary(@Req() request: AuthenticatedRequest) {
    return this.accountService.getSummary(request.user.id);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Atualizar perfil do usuário' })
  @ApiOkResponse({ description: 'Perfil atualizado.' })
  @ApiValidationError()
  profile(@Req() request: AuthenticatedRequest, @Body() body: UpdateProfileDto) {
    return this.accountService.updateProfile(request.user.id, body);
  }

  @Patch('consent')
  @ApiOperation({ summary: 'Atualizar preferências de consentimento LGPD' })
  @ApiOkResponse({ description: 'Preferências de consentimento registradas.' })
  @ApiValidationError()
  consent(@Req() request: AuthenticatedRequest, @Body() body: UpdateConsentDto) {
    return this.accountService.updateConsent(request.user.id, body);
  }

  @Post('privacy/anonymize')
  @UseGuards(PublicRateLimitGuard)
  @PublicRateLimit({ limit: 3, windowMs: 300_000 })
  @ApiRateLimited()
  @ApiOperation({ summary: 'Solicitar anonimização/exclusão de conta (LGPD)', description: 'Exige senha atual e confirmação textual exata. Rate limit: 3 req / 5 min.' })
  @ApiCreatedResponse({ description: 'Conta anonimizada e sessão encerrada.' })
  @ApiValidationError()
  async anonymize(
    @Req() request: AuthenticatedRequest,
    @Body() body: AnonymizeAccountDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.accountService.anonymizeAccount(request.user.id, body);
    const options = sessionCookieOptions();
    response.clearCookie('je_access', options);
    response.clearCookie('je_refresh', options);
    return result;
  }

  @Get('orders')
  @ApiOperation({ summary: 'Listar pedidos do usuário' })
  @ApiOkResponse({ description: 'Lista paginada de pedidos do usuário.' })
  orders(@Req() request: AuthenticatedRequest, @Query() query: AccountOrdersQueryDto) {
    return this.accountService.listOrders(request.user.id, query);
  }

  @Get('orders/:publicId')
  @ApiParam({ name: 'publicId', type: String })
  @ApiOperation({ summary: 'Detalhar pedido do usuário' })
  @ApiOkResponse({ description: 'Detalhes do pedido.' })
  order(@Req() request: AuthenticatedRequest, @Param('publicId') publicId: string) {
    return this.accountService.getOrder(request.user.id, publicId);
  }

  @Get('addresses')
  @ApiOperation({ summary: 'Listar endereços do usuário' })
  @ApiOkResponse({ description: 'Endereços cadastrados.' })
  addresses(@Req() request: AuthenticatedRequest) {
    return this.accountService.listAddresses(request.user.id);
  }

  @Post('addresses')
  @ApiOperation({ summary: 'Cadastrar endereço' })
  @ApiCreatedResponse({ description: 'Endereço criado.' })
  @ApiValidationError()
  createAddress(@Req() request: AuthenticatedRequest, @Body() body: CreateAddressDto) {
    return this.accountService.createAddress(request.user.id, body);
  }

  @Patch('addresses/:publicId')
  @ApiParam({ name: 'publicId', type: String })
  @ApiOperation({ summary: 'Atualizar endereço' })
  @ApiOkResponse({ description: 'Endereço atualizado.' })
  @ApiValidationError()
  updateAddress(@Req() request: AuthenticatedRequest, @Param('publicId') publicId: string, @Body() body: UpdateAddressDto) {
    return this.accountService.updateAddress(request.user.id, publicId, body);
  }

  @Delete('addresses/:publicId')
  @ApiParam({ name: 'publicId', type: String })
  @ApiOperation({ summary: 'Remover endereço' })
  @ApiOkResponse({ description: 'Endereço removido.' })
  deleteAddress(@Req() request: AuthenticatedRequest, @Param('publicId') publicId: string) {
    return this.accountService.deleteAddress(request.user.id, publicId);
  }

  @Post('addresses/:publicId/default')
  @ApiParam({ name: 'publicId', type: String })
  @ApiOperation({ summary: 'Definir endereço padrão' })
  @ApiCreatedResponse({ description: 'Endereço definido como padrão.' })
  defaultAddress(@Req() request: AuthenticatedRequest, @Param('publicId') publicId: string) {
    return this.accountService.setDefaultAddress(request.user.id, publicId);
  }

  @Get('favorites')
  @ApiOperation({ summary: 'Listar produtos favoritos' })
  @ApiOkResponse({ description: 'Lista de favoritos.' })
  favorites(@Req() request: AuthenticatedRequest) {
    return this.accountService.listFavorites(request.user.id);
  }

  @Post('favorites')
  @ApiOperation({ summary: 'Adicionar produto aos favoritos' })
  @ApiCreatedResponse({ description: 'Produto adicionado aos favoritos.' })
  @ApiValidationError()
  addFavorite(@Req() request: AuthenticatedRequest, @Body() body: AddFavoriteDto) {
    return this.accountService.addFavorite(request.user.id, body);
  }

  @Delete('favorites/:productId')
  @ApiParam({ name: 'productId', type: String })
  @ApiOperation({ summary: 'Remover produto dos favoritos' })
  @ApiOkResponse({ description: 'Produto removido dos favoritos.' })
  removeFavorite(@Req() request: AuthenticatedRequest, @Param('productId') productId: string) {
    return this.accountService.removeFavorite(request.user.id, productId);
  }

  @Patch('password')
  @UseGuards(PublicRateLimitGuard)
  @PublicRateLimit({ limit: 5, windowMs: 60_000 })
  @ApiRateLimited()
  @ApiOperation({ summary: 'Alterar senha do usuário', description: 'Rate limit: 5 req / min.' })
  @ApiOkResponse({ description: 'Senha alterada com sucesso.' })
  @ApiValidationError()
  password(@Req() request: AuthenticatedRequest, @Body() body: ChangePasswordDto) {
    return this.accountService.changePassword(request.user.id, body.currentPassword, body.newPassword);
  }
}
