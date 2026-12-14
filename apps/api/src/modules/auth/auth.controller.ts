import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { IsEmail, IsString, Length, MaxLength, MinLength } from 'class-validator';
import type { Request, Response } from 'express';
import { SanitizeText } from '../../common/security/input-sanitization';
import { sessionCookieOptions } from '../../common/security/cookie-options';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { AuthService } from './auth.service';
import { SessionGuard } from './guards/session.guard';

class LoginDto {
  @SanitizeText()
  @IsEmail()
  @MaxLength(191)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(255)
  password!: string;
}

class CheckEmailDto {
  @SanitizeText()
  @IsEmail()
  @MaxLength(191)
  email!: string;
}

class RegisterDto {
  @SanitizeText()
  @IsEmail()
  @MaxLength(191)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(255)
  password!: string;

  @SanitizeText()
  @IsString()
  @Length(2, 100)
  firstName!: string;

  @SanitizeText()
  @IsString()
  @Length(2, 100)
  lastName!: string;
}

class AdminHandoffExchangeDto {
  @SanitizeText()
  @IsString()
  @MinLength(16)
  @MaxLength(255)
  code!: string;
}

class ForgotPasswordDto {
  @SanitizeText()
  @IsEmail()
  @MaxLength(191)
  email!: string;
}

class ResetPasswordDto {
  @SanitizeText()
  @IsString()
  @MinLength(16)
  @MaxLength(512)
  token!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(255)
  newPassword!: string;
}

type RequestWithCookies = Request & {
  cookies?: Record<string, string | undefined>;
};

@UseGuards(PublicRateLimitGuard)
@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @PublicRateLimit({ limit: 10, windowMs: 300_000 })
  @Post('check-email')
  async checkEmail(@Body() body: CheckEmailDto) {
    const exists = await this.authService.checkEmailExists(body.email);
    return { exists };
  }

  @PublicRateLimit({ limit: 15, windowMs: 60_000 })
  @Post('login')
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response) {
    const session = await this.authService.login(body.email, body.password);
    this.setSessionCookies(response, session.accessToken, session.refreshToken, session.expiresAt);
    return { user: session.user };
  }

  @PublicRateLimit({ limit: 5, windowMs: 60_000 })
  @Post('register')
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @PublicRateLimit({ limit: 30, windowMs: 60_000 })
  @Post('refresh')
  async refresh(@Req() request: RequestWithCookies, @Res({ passthrough: true }) response: Response) {
    const session = await this.authService.refresh(request.cookies?.je_refresh ?? '');
    this.setSessionCookies(response, session.accessToken, session.refreshToken, session.expiresAt);
    return { user: session.user };
  }

  @UseGuards(SessionGuard)
  @PublicRateLimit({ limit: 10, windowMs: 60_000 })
  @Post('admin-handoff')
  createAdminHandoff(@Req() request: RequestWithCookies) {
    const authHeader = typeof request.headers?.authorization === 'string' ? request.headers.authorization : undefined;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    const token = request.cookies?.je_access || bearerToken || '';
    return this.authService.createAdminHandoffCode(token);
  }

  @PublicRateLimit({ limit: 10, windowMs: 60_000 })
  @Post('admin-handoff/exchange')
  async exchangeAdminHandoff(@Body() body: AdminHandoffExchangeDto, @Res({ passthrough: true }) response: Response) {
    const session = await this.authService.exchangeAdminHandoffCode(body.code);
    this.setSessionCookies(response, session.accessToken, session.refreshToken, session.expiresAt);
    return { user: session.user };
  }

  @Post('logout')
  async logout(@Req() request: RequestWithCookies, @Res({ passthrough: true }) response: Response) {
    await this.authService.logout(request.cookies?.je_refresh);
    this.clearSessionCookies(response);
    return { ok: true };
  }

  @Get('capabilities')
  capabilities() {
    return this.authService.getCapabilities();
  }

  @PublicRateLimit({ limit: 5, windowMs: 300_000 })
  @Post('forgot-password')
  forgotPassword(@Body() body: ForgotPasswordDto) {
    return this.authService.forgotPassword(body.email);
  }

  @PublicRateLimit({ limit: 5, windowMs: 300_000 })
  @Post('reset-password')
  resetPassword(@Body() body: ResetPasswordDto) {
    return this.authService.resetPassword(body.token, body.newPassword);
  }

  @UseGuards(SessionGuard)
  @Get('me')
  me(@Req() request: Request & { user: unknown }) {
    return { user: request.user };
  }

  private setSessionCookies(
    response: Response,
    accessToken: string,
    refreshToken: string,
    expiresAt: Date,
  ): void {
    const options = this.cookieOptions();
    response.cookie('je_access', accessToken, options);
    response.cookie('je_refresh', refreshToken, { ...options, expires: expiresAt });
  }

  private clearSessionCookies(response: Response): void {
    const options = this.cookieOptions();
    response.clearCookie('je_access', options);
    response.clearCookie('je_refresh', options);
  }

  private cookieOptions() {
    return sessionCookieOptions();
  }
}
