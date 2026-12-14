import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthenticatedUser } from '../auth/auth.service';
import { SessionGuard } from '../auth/guards/session.guard';
import { sessionCookieOptions } from '../../common/security/cookie-options';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { AccountService } from './account.service';
import { AddFavoriteDto, AccountOrdersQueryDto, AnonymizeAccountDto, ChangePasswordDto, CreateAddressDto, UpdateAddressDto, UpdateConsentDto, UpdateProfileDto } from './account.dto';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

@UseGuards(SessionGuard)
@Controller('account')
export class AccountController {
  constructor(@Inject(AccountService) private readonly accountService: AccountService) {}

  @Get()
  summary(@Req() request: AuthenticatedRequest) {
    return this.accountService.getSummary(request.user.id);
  }

  @Patch('profile')
  profile(@Req() request: AuthenticatedRequest, @Body() body: UpdateProfileDto) {
    return this.accountService.updateProfile(request.user.id, body);
  }

  @Patch('consent')
  consent(@Req() request: AuthenticatedRequest, @Body() body: UpdateConsentDto) {
    return this.accountService.updateConsent(request.user.id, body);
  }

  @Post('privacy/anonymize')
  @UseGuards(PublicRateLimitGuard)
  @PublicRateLimit({ limit: 3, windowMs: 300_000 })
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
  orders(@Req() request: AuthenticatedRequest, @Query() query: AccountOrdersQueryDto) {
    return this.accountService.listOrders(request.user.id, query);
  }

  @Get('orders/:publicId')
  order(@Req() request: AuthenticatedRequest, @Param('publicId') publicId: string) {
    return this.accountService.getOrder(request.user.id, publicId);
  }

  @Get('addresses')
  addresses(@Req() request: AuthenticatedRequest) {
    return this.accountService.listAddresses(request.user.id);
  }

  @Post('addresses')
  createAddress(@Req() request: AuthenticatedRequest, @Body() body: CreateAddressDto) {
    return this.accountService.createAddress(request.user.id, body);
  }

  @Patch('addresses/:publicId')
  updateAddress(@Req() request: AuthenticatedRequest, @Param('publicId') publicId: string, @Body() body: UpdateAddressDto) {
    return this.accountService.updateAddress(request.user.id, publicId, body);
  }

  @Delete('addresses/:publicId')
  deleteAddress(@Req() request: AuthenticatedRequest, @Param('publicId') publicId: string) {
    return this.accountService.deleteAddress(request.user.id, publicId);
  }

  @Post('addresses/:publicId/default')
  defaultAddress(@Req() request: AuthenticatedRequest, @Param('publicId') publicId: string) {
    return this.accountService.setDefaultAddress(request.user.id, publicId);
  }

  @Get('favorites')
  favorites(@Req() request: AuthenticatedRequest) {
    return this.accountService.listFavorites(request.user.id);
  }

  @Post('favorites')
  addFavorite(@Req() request: AuthenticatedRequest, @Body() body: AddFavoriteDto) {
    return this.accountService.addFavorite(request.user.id, body);
  }

  @Delete('favorites/:productId')
  removeFavorite(@Req() request: AuthenticatedRequest, @Param('productId') productId: string) {
    return this.accountService.removeFavorite(request.user.id, productId);
  }

  @Patch('password')
  @UseGuards(PublicRateLimitGuard)
  @PublicRateLimit({ limit: 5, windowMs: 60_000 })
  password(@Req() request: AuthenticatedRequest, @Body() body: ChangePasswordDto) {
    return this.accountService.changePassword(request.user.id, body.currentPassword, body.newPassword);
  }
}
