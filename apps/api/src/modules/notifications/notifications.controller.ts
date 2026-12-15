import { Body, Controller, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation, ApiProperty, ApiPropertyOptional, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { EmailEventKey } from '@prisma/client';
import { IsEmail, IsEnum, IsObject, IsOptional, IsString, Length } from 'class-validator';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiErrorResponseDto, ApiRateLimited, ApiValidationError } from '../docs/openapi.dto';
import { NotificationPayload, NotificationsService } from './notifications.service';

class TestEmailDto {
  @ApiProperty({ type: String, format: 'email' })
  @IsEmail() recipient!: string;
}

class TestTemplateDto extends TestEmailDto {
  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  @IsOptional() @IsObject() variables?: NotificationPayload;
}

class TestTemplateParamsDto {
  @ApiProperty({ enum: EmailEventKey, enumName: 'EmailEventKey' })
  @IsEnum(EmailEventKey) key!: EmailEventKey;
  @ApiProperty({ type: String, minLength: 2, maxLength: 10, example: 'pt-BR' })
  @IsString() @Length(2, 10) locale!: string;
}

@ApiTags('Admin — Notificações & E-mail')
@ApiAdminProtected(Permissions.NOTIFICATIONS_MANAGE)
@ApiRateLimited()
@UseGuards(SessionGuard, PermissionGuard, PublicRateLimitGuard)
@PublicRateLimit({ limit: 10, windowMs: 60_000 })
@Controller('admin/settings')
export class NotificationsController {
  constructor(@Inject(NotificationsService) private readonly notificationsService: NotificationsService) {}

  @Post('email/test')
  @RequirePermissions(Permissions.NOTIFICATIONS_MANAGE)
  @ApiOperation({ summary: 'Enviar e-mail de teste via SMTP' })
  @ApiCreatedResponse({ description: 'E-mail de teste enviado.', schema: { type: 'object', properties: { ok: { type: 'boolean' } } } })
  @ApiServiceUnavailableResponse({ type: ApiErrorResponseDto, description: 'SMTP não configurado (SMTP_NOT_CONFIGURED).' })
  @ApiValidationError()
  testEmail(@Body() body: TestEmailDto) {
    return this.notificationsService.sendTestEmail(body.recipient).then(() => ({ ok: true }));
  }

  @Post('templates/:key/:locale/test')
  @RequirePermissions(Permissions.NOTIFICATIONS_MANAGE)
  @ApiOperation({ summary: 'Enviar e-mail de teste usando template específico' })
  @ApiCreatedResponse({ description: 'Template testado com sucesso.', schema: { type: 'object', properties: { ok: { type: 'boolean' } } } })
  @ApiServiceUnavailableResponse({ type: ApiErrorResponseDto, description: 'SMTP não configurado (SMTP_NOT_CONFIGURED).' })
  @ApiValidationError()
  testTemplate(@Param() params: TestTemplateParamsDto, @Body() body: TestTemplateDto) {
    return this.notificationsService.sendTemplateTest(params.key, params.locale, body.recipient, body.variables).then(() => ({ ok: true }));
  }
}
