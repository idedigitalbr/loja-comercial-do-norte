import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiValidationError } from '../docs/openapi.dto';
import { EmailTemplateDto, LegalSettingsDto, NotificationPreferenceDto, NotificationRouteParamsDto, PaymentConnectionTestDto, PaymentSettingsDto, SiteBannerDto, SiteBannerUpdateDto, SiteUpdateDto, SmtpSettingsDto, TemplateRouteParamsDto } from './settings.dto';
import { PaymentSettingsService } from './payment-settings.service';
import { SettingsService } from './settings.service';

@ApiTags('Admin — Configurações')
@ApiAdminProtected('settings.manage / payments.manage / notifications.manage')
@UseGuards(SessionGuard, PermissionGuard)
@Controller('admin/settings')
export class SettingsController {
  constructor(
    @Inject(SettingsService) private readonly settingsService: SettingsService,
    @Inject(PaymentSettingsService) private readonly paymentSettingsService: PaymentSettingsService,
  ) {}

  @Get()
  @RequirePermissions(Permissions.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Snapshot completo de configurações administrativas (permissão: settings.manage)' })
  @ApiOkResponse({ description: 'Snapshot de configurações sem expor segredos.' })
  snapshot() {
    return this.settingsService.getAdminSnapshot();
  }

  @Get('site')
  @RequirePermissions(Permissions.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Obter configurações institucionais do site (permissão: settings.manage)' })
  @ApiOkResponse({ description: 'Configurações do site.' })
  site() {
    return this.settingsService.getAdminSnapshot().then(({ site }) => site);
  }

  @Put('site')
  @RequirePermissions(Permissions.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Atualizar configurações do site (permissão: settings.manage)' })
  @ApiOkResponse({ description: 'Configurações atualizadas.' })
  @ApiValidationError()
  updateSite(@Body() body: SiteUpdateDto) {
    return this.settingsService.updateSite(body);
  }

  @Get('banners')
  @RequirePermissions(Permissions.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Listar banners da Home (permissão: settings.manage)' })
  @ApiOkResponse({ description: 'Lista de banners.' })
  banners() {
    return this.settingsService.listBanners();
  }

  @Post('banners')
  @RequirePermissions(Permissions.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Criar banner da Home (permissão: settings.manage)' })
  @ApiCreatedResponse({ description: 'Banner criado.' })
  @ApiValidationError()
  createBanner(@Body() body: SiteBannerDto) {
    return this.settingsService.createBanner(body);
  }

  @Patch('banners/:id')
  @RequirePermissions(Permissions.SETTINGS_MANAGE)
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Atualizar banner (permissão: settings.manage)' })
  @ApiOkResponse({ description: 'Banner atualizado.' })
  @ApiValidationError()
  updateBanner(@Param('id') id: string, @Body() body: SiteBannerUpdateDto) {
    return this.settingsService.updateBanner(id, body);
  }

  @Delete('banners/:id')
  @RequirePermissions(Permissions.SETTINGS_MANAGE)
  @ApiParam({ name: 'id', type: String })
  @ApiOperation({ summary: 'Remover banner (permissão: settings.manage)' })
  @ApiOkResponse({ description: 'Banner removido.' })
  deleteBanner(@Param('id') id: string) {
    return this.settingsService.deleteBanner(id);
  }

  @Get('payments')
  @RequirePermissions(Permissions.PAYMENTS_MANAGE)
  @ApiOperation({ summary: 'Obter configurações de pagamento (permissão: payments.manage)' })
  @ApiOkResponse({ description: 'Configurações de pagamento (credenciais mascaradas).' })
  payments() {
    return this.settingsService.getPaymentSettings();
  }

  @Put('payments')
  @RequirePermissions(Permissions.PAYMENTS_MANAGE)
  @ApiOperation({ summary: 'Atualizar configurações de pagamento (permissão: payments.manage)' })
  @ApiOkResponse({ description: 'Configurações de pagamento salvas.' })
  @ApiValidationError()
  updatePayments(@Body() body: PaymentSettingsDto) {
    return this.settingsService.updatePaymentSettings(body);
  }

  @Post('payments/test')
  @RequirePermissions(Permissions.PAYMENTS_MANAGE)
  @ApiOperation({ summary: 'Testar conexão com gateway de pagamento (permissão: payments.manage)' })
  @ApiCreatedResponse({ description: 'Resultado do teste de conexão.' })
  @ApiValidationError()
  testPayments(@Body() body: PaymentConnectionTestDto) {
    return this.paymentSettingsService.testConnection(body);
  }

  @Get('email')
  @RequirePermissions(Permissions.NOTIFICATIONS_MANAGE)
  @ApiOperation({ summary: 'Obter configurações SMTP (permissão: notifications.manage)' })
  @ApiOkResponse({ description: 'Configurações SMTP (senha não retornada).' })
  email() {
    return this.settingsService.getSmtpSettings();
  }

  @Put('email')
  @RequirePermissions(Permissions.NOTIFICATIONS_MANAGE)
  @ApiOperation({ summary: 'Atualizar configurações SMTP (permissão: notifications.manage)' })
  @ApiOkResponse({ description: 'Configurações SMTP atualizadas.' })
  @ApiValidationError()
  updateEmail(@Body() body: SmtpSettingsDto) {
    return this.settingsService.updateSmtpSettings(body);
  }

  @Get('templates')
  @RequirePermissions(Permissions.NOTIFICATIONS_MANAGE)
  @ApiOperation({ summary: 'Listar templates de e-mail (permissão: notifications.manage)' })
  @ApiOkResponse({ description: 'Lista de templates sanitizados.' })
  templates() {
    return this.settingsService.listEmailTemplates();
  }

  @Put('templates/:key/:locale')
  @RequirePermissions(Permissions.NOTIFICATIONS_MANAGE)
  @ApiOperation({ summary: 'Atualizar template de e-mail (permissão: notifications.manage)' })
  @ApiOkResponse({ description: 'Template atualizado e sanitizado.' })
  @ApiValidationError()
  updateTemplate(@Param() params: TemplateRouteParamsDto, @Body() body: EmailTemplateDto) {
    return this.settingsService.updateEmailTemplate(params.key, params.locale, body);
  }

  @Put('notifications/:eventKey')
  @RequirePermissions(Permissions.NOTIFICATIONS_MANAGE)
  @ApiOperation({ summary: 'Atualizar preferência de notificação (permissão: notifications.manage)' })
  @ApiOkResponse({ description: 'Preferência atualizada.' })
  @ApiValidationError()
  updateNotification(@Param() params: NotificationRouteParamsDto, @Body() body: NotificationPreferenceDto) {
    return this.settingsService.updateNotificationPreference(params.eventKey, body);
  }

  @Get('legal')
  @RequirePermissions(Permissions.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Obter configurações jurídicas e LGPD (permissão: settings.manage)' })
  @ApiOkResponse({ description: 'Dados legais e políticas.' })
  legal() {
    return this.settingsService.getLegalSettings();
  }

  @Patch('legal')
  @RequirePermissions(Permissions.SETTINGS_MANAGE)
  @ApiOperation({ summary: 'Atualizar configurações jurídicas e LGPD (permissão: settings.manage)' })
  @ApiOkResponse({ description: 'Dados legais atualizados.' })
  @ApiValidationError()
  updateLegal(@Body() body: LegalSettingsDto) {
    return this.settingsService.updateLegalSettings(body);
  }
}

@ApiTags('Configurações Públicas do Site')
@Controller('site')
export class PublicSiteConfigController {
  constructor(@Inject(SettingsService) private readonly settingsService: SettingsService) {}

  @Get('config')
  @ApiOperation({ summary: 'Obter configuração pública do site', description: 'Retorna nome, logo, contatos, banners ativos e dados legais públicos.' })
  @ApiOkResponse({ description: 'Configuração pública da loja.' })
  publicConfig() {
    return this.settingsService.getPublicConfig();
  }
}
