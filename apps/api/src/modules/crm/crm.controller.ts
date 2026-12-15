import { Body, Controller, Get, Headers, Inject, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { ApiRateLimited, ApiValidationError } from '../docs/openapi.dto';
import { CrmService } from './crm.service';
import { CreateCrmLeadDto, GetCrmLeadSessionQueryDto } from './crm.types';
import { signCrmSessionToken } from './crm-session-token';

function maskLeadPhone(phone: string): string {
  if (!phone || phone.length < 4) return '****';
  return `${'*'.repeat(Math.max(4, phone.length - 4))}${phone.slice(-4)}`;
}

@ApiTags('CRM Público (Chat Norti)')
@ApiRateLimited()
@UseGuards(PublicRateLimitGuard)
@Controller('crm')
export class CrmController {
  constructor(@Inject(CrmService) private readonly crmService: CrmService) {}

  @PublicRateLimit({ limit: 30, windowMs: 60_000 })
  @Post('leads')
  @ApiOperation({
    summary: 'Criar ou atualizar lead do Chat Norti',
    description: 'Retorna `sessionToken` HMAC-SHA256 e telefone mascarado. Rate limit: 30 req / min.',
  })
  @ApiCreatedResponse({ description: 'Lead registrado com token de sessão.' })
  @ApiValidationError()
  async createLead(@Body() body: CreateCrmLeadDto) {
    const lead = await this.crmService.createLead(body);
    return {
      publicId: lead.publicId,
      sessionToken: signCrmSessionToken(lead.publicId),
      customerName: lead.customerName,
      customerPhone: maskLeadPhone(lead.customerPhone),
      preferredStore: lead.preferredStore,
      storeId: lead.storeId,
      subject: lead.subject,
      conversationLog: lead.conversationLog,
    };
  }

  @PublicRateLimit({ limit: 30, windowMs: 60_000 })
  @Get('leads/session')
  @ApiBearerAuth('crmSessionToken')
  @ApiOperation({
    summary: 'Recuperar sessão de lead no Chat Norti',
    description: 'Exige `Authorization: Bearer <sessionToken>` válido para o `publicId` informado.',
  })
  @ApiOkResponse({ description: 'Estado da sessão do lead (telefone mascarado).' })
  async getLeadSession(
    @Query() query: GetCrmLeadSessionQueryDto,
    @Headers('authorization') authorization?: string,
  ) {
    const cleanPublicId = query.publicId?.trim();
    if (!cleanPublicId) {
      return { found: false, lead: null };
    }
    const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    const lead = await this.crmService.getLeadSession({ publicId: cleanPublicId, sessionToken: bearerToken });
    if (!lead) {
      return { found: false, lead: null };
    }
    return {
      found: true,
      lead: {
        publicId: lead.publicId,
        customerName: lead.customerName,
        customerPhone: maskLeadPhone(lead.customerPhone),
        preferredStore: lead.preferredStore,
        storeId: lead.storeId,
        subject: lead.subject,
        conversationLog: lead.conversationLog,
      },
    };
  }
}
