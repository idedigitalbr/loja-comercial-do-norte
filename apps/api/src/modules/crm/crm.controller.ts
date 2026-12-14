import { Body, Controller, Get, Inject, Post, Query, UseGuards } from '@nestjs/common';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { CrmService } from './crm.service';
import { CreateCrmLeadDto, GetCrmLeadSessionQueryDto } from './crm.types';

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
  createLead(@Body() body: CreateCrmLeadDto) {
    return this.crmService.createLead(body);
  }

  @PublicRateLimit({ limit: 30, windowMs: 60_000 })
  @Get('leads/session')
  async getLeadSession(@Query() query: GetCrmLeadSessionQueryDto) {
    const cleanPublicId = query.publicId?.trim();
    if (!cleanPublicId) {
      return { found: false, lead: null };
    }
    const lead = await this.crmService.getLeadSession({ publicId: cleanPublicId });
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
