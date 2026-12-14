import { Body, Controller, Get, Headers, Inject, Post, Query, UseGuards } from '@nestjs/common';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { CrmService } from './crm.service';
import { CreateCrmLeadDto, GetCrmLeadSessionQueryDto } from './crm.types';
import { signCrmSessionToken } from './crm-session-token';

function maskLeadPhone(phone: string): string {
  if (!phone || phone.length < 4) return '****';
  return `${'*'.repeat(Math.max(4, phone.length - 4))}${phone.slice(-4)}`;
}

@UseGuards(PublicRateLimitGuard)
@Controller('crm')
export class CrmController {
  constructor(@Inject(CrmService) private readonly crmService: CrmService) {}

  @PublicRateLimit({ limit: 30, windowMs: 60_000 })
  @Post('leads')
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
