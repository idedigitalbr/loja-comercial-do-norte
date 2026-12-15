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
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { IsEmail, IsString, Length, MaxLength, MinLength } from 'class-validator';
import type { Request, Response } from 'express';
import { SanitizeText } from '../../common/security/input-sanitization';
import { sessionCookieOptions } from '../../common/security/cookie-options';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { ApiAuthRequired, ApiErrorResponseDto, ApiRateLimited, ApiValidationError } from '../docs/openapi.dto';
import { AuthService } from './auth.service';
import { SessionGuard } from './guards/session.guard';

class LoginDto {
  @ApiProperty({ type: String, format: 'email', maxLength: 191, example: 'cliente@exemplo.com.br' })
  @SanitizeText()
  @IsEmail()
  @MaxLength(191)
  email!: string;

  @ApiProperty({ type: String, minLength: 8, maxLength: 255, format: 'password' })
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  password!: string;
}

class CheckEmailDto {
  @ApiProperty({ type: String, format: 'email', maxLength: 191, example: 'cliente@exemplo.com.br' })
  @SanitizeText()
  @IsEmail()
  @MaxLength(191)
  email!: string;
}

class RegisterDto {
  @ApiProperty({ type: String, format: 'email', maxLength: 191, example: 'novo@exemplo.com.br' })
  @SanitizeText()
  @IsEmail()
  @MaxLength(191)
  email!: string;

  @ApiProperty({ type: String, minLength: 8, maxLength: 255, format: 'password' })
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  password!: string;

  @ApiProperty({ type: String, minLength: 2, maxLength: 100, example: 'Maria' })
  @SanitizeText()
  @IsString()
  @Length(2, 100)
  firstName!: string;

  @ApiProperty({ type: String, minLength: 2, maxLength: 100, example: 'Silva' })
  @SanitizeText()
  @IsString()
  @Length(2, 100)
  lastName!: string;
}

class AdminHandoffExchangeDto {
  @ApiProperty({ type: String, minLength: 16, maxLength: 255, description: 'Código de uso único emitido por POST /api/v1/auth/admin-handoff.' })
  @SanitizeText()
  @IsString()
  @MinLength(16)
  @MaxLength(255)
  code!: string;
}

class ForgotPasswordDto {
  @ApiProperty({ type: String, format: 'email', maxLength: 191 })
  @SanitizeText()
  @IsEmail()
  @MaxLength(191)
  email!: string;
}

class ResetPasswordDto {
  @ApiProperty({ type: String, minLength: 16, maxLength: 512 })
  @SanitizeText()
  @IsString()
  @MinLength(16)
  @MaxLength(512)
  token!: string;

  @ApiProperty({ type: String, minLength: 8, maxLength: 255, format: 'password' })
  @IsString()
  @MinLength(8)
  @MaxLength(255)
  newPassword!: string;
}

type RequestWithCookies = Request & {
  cookies?: Record<string, string | undefined>;
};

@ApiTags('Autenticação')
@ApiRateLimited()
@UseGuards(PublicRateLimitGuard)
@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @PublicRateLimit({ limit: 10, windowMs: 300_000 })
  @Post('check-email')
  @ApiOperation({ summary: 'Verificar existência de e-mail', description: 'Rate limit: 10 req / 5 min.' })
  @ApiCreatedResponse({ description: 'Indica se o e-mail já está cadastrado.', schema: { type: 'object', properties: { exists: { type: 'boolean' } } } })
  @ApiValidationError()
  async checkEmail(@Body() body: CheckEmailDto) {
    const exists = await this.authService.checkEmailExists(body.email);
    return { exists };
  }

  @PublicRateLimit({ limit: 15, windowMs: 60_000 })
  @Post('login')
  @ApiOperation({ summary: 'Autenticar usuário', description: 'Emite cookies HttpOnly `je_access` e `je_refresh`. Rate limit: 15 req / min.' })
  @ApiCreatedResponse({ description: 'Sessão iniciada com sucesso.' })
  @ApiUnauthorizedResponse({ type: ApiErrorResponseDto, description: 'Credenciais inválidas ou conta inativa.' })
  @ApiValidationError()
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response) {
    const session = await this.authService.login(body.email, body.password);
    this.setSessionCookies(response, session.accessToken, session.refreshToken, session.expiresAt);
    return { user: session.user };
  }

  @PublicRateLimit({ limit: 5, windowMs: 60_000 })
  @Post('register')
  @ApiOperation({ summary: 'Cadastrar novo cliente', description: 'Rate limit: 5 req / min.' })
  @ApiCreatedResponse({ description: 'Conta criada com papel padrão CUSTOMER.' })
  @ApiValidationError()
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @PublicRateLimit({ limit: 30, windowMs: 60_000 })
  @Post('refresh')
  @ApiOperation({ summary: 'Renovar sessão via cookie je_refresh', description: 'Rotaciona o refresh token e renova `je_access`. Rate limit: 30 req / min.' })
  @ApiCreatedResponse({ description: 'Sessão renovada.' })
  @ApiUnauthorizedResponse({ type: ApiErrorResponseDto, description: 'Refresh token ausente ou inválido.' })
  async refresh(@Req() request: RequestWithCookies, @Res({ passthrough: true }) response: Response) {
    const session = await this.authService.refresh(request.cookies?.je_refresh ?? '');
    this.setSessionCookies(response, session.accessToken, session.refreshToken, session.expiresAt);
    return { user: session.user };
  }

  @UseGuards(SessionGuard)
  @PublicRateLimit({ limit: 10, windowMs: 60_000 })
  @Post('admin-handoff')
  @ApiAuthRequired()
  @ApiOperation({ summary: 'Gerar código de handoff único para o painel Admin', description: 'Requer sessão ativa. Código de uso único e curta duração persistido no PostgreSQL.' })
  @ApiCreatedResponse({ description: 'Código de handoff gerado.' })
  createAdminHandoff(@Req() request: RequestWithCookies) {
    const authHeader = typeof request.headers?.authorization === 'string' ? request.headers.authorization : undefined;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    const token = request.cookies?.je_access || bearerToken || '';
    return this.authService.createAdminHandoffCode(token);
  }

  @PublicRateLimit({ limit: 10, windowMs: 60_000 })
  @Post('admin-handoff/exchange')
  @ApiOperation({ summary: 'Trocar código de handoff por sessão no Admin', description: 'Consumo atômico do código e emissão dos cookies `je_access` e `je_refresh`.' })
  @ApiCreatedResponse({ description: 'Sessão estabelecida no Admin.' })
  @ApiUnauthorizedResponse({ type: ApiErrorResponseDto, description: 'Código inválido ou expirado.' })
  @ApiValidationError()
  async exchangeAdminHandoff(@Body() body: AdminHandoffExchangeDto, @Res({ passthrough: true }) response: Response) {
    const session = await this.authService.exchangeAdminHandoffCode(body.code);
    this.setSessionCookies(response, session.accessToken, session.refreshToken, session.expiresAt);
    return { user: session.user };
  }

  @Post('logout')
  @ApiOperation({ summary: 'Encerrar sessão', description: 'Revoga o refresh token atual e limpa os cookies `je_access` e `je_refresh`.' })
  @ApiCreatedResponse({ description: 'Logout concluído.', schema: { type: 'object', properties: { ok: { type: 'boolean', example: true } } } })
  async logout(@Req() request: RequestWithCookies, @Res({ passthrough: true }) response: Response) {
    await this.authService.logout(request.cookies?.je_refresh);
    this.clearSessionCookies(response);
    return { ok: true };
  }

  @Get('capabilities')
  @ApiOperation({ summary: 'Consultar capacidades públicas de autenticação', description: 'Informa disponibilidade real de recursos como recuperação de senha (dependente de SMTP).' })
  @ApiOkResponse({ description: 'Mapa de capacidades de autenticação.' })
  capabilities() {
    return this.authService.getCapabilities();
  }

  @PublicRateLimit({ limit: 5, windowMs: 300_000 })
  @Post('forgot-password')
  @ApiOperation({ summary: 'Solicitar recuperação de senha', description: 'Envia link de redefinição por e-mail quando SMTP está configurado. Rate limit: 5 req / 5 min.' })
  @ApiCreatedResponse({ description: 'Solicitação processada.' })
  @ApiServiceUnavailableResponse({ type: ApiErrorResponseDto, description: 'SMTP não configurado (SMTP_NOT_CONFIGURED).' })
  @ApiValidationError()
  forgotPassword(@Body() body: ForgotPasswordDto) {
    return this.authService.forgotPassword(body.email);
  }

  @PublicRateLimit({ limit: 5, windowMs: 300_000 })
  @Post('reset-password')
  @ApiOperation({ summary: 'Redefinir senha com token', description: 'Rate limit: 5 req / 5 min.' })
  @ApiCreatedResponse({ description: 'Senha redefinida com sucesso.' })
  @ApiValidationError()
  resetPassword(@Body() body: ResetPasswordDto) {
    return this.authService.resetPassword(body.token, body.newPassword);
  }

  @UseGuards(SessionGuard)
  @Get('me')
  @ApiAuthRequired()
  @ApiOperation({ summary: 'Obter usuário autenticado atual' })
  @ApiOkResponse({ description: 'Dados do usuário autenticado, papéis e permissões.' })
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
