import { ForbiddenException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { LeadStage, Prisma } from '@prisma/client';
import { normalizePhoneDigits, sanitizePlainText } from '../../common/security/input-sanitization';
import { PrismaService } from '../database/prisma.service';
import { AddLeadNoteDto, CreateCrmLeadDto, ListCrmLeadsQueryDto } from './crm.types';
import { formatQuoteLeadSubject, mapQuoteStatusToLeadStage, resolveStoreFromQuote } from './quote-lead-sync';

const leadInclude = {
  leadNotes: {
    orderBy: { createdAt: 'desc' as const },
  },
  quotes: {
    orderBy: { createdAt: 'desc' as const },
    include: {
      items: { orderBy: { createdAt: 'asc' as const } },
      events: { orderBy: { createdAt: 'desc' as const } },
    },
  },
};

export type InMemoryLead = {
  id: string;
  publicId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  preferredStore: string;
  storeId: string | null;
  subject: string;
  stage: LeadStage;
  origin: string;
  conversationLog: unknown;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  leadNotes: Array<{
    id: string;
    leadId: string;
    authorName: string;
    content: string;
    createdAt: Date;
  }>;
};

@Injectable()
export class CrmService {
  private readonly logger = new Logger(CrmService.name);
  private readonly memoryLeads: Map<string, InMemoryLead> = new Map();

  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async createLead(input: CreateCrmLeadDto) {
    const cleanPublicId = input.publicId ? sanitizePlainText(input.publicId) : '';
    const publicId =
      cleanPublicId ||
      `lead-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const customerName = sanitizePlainText(input.customerName);
    const customerPhone = sanitizePlainText(input.customerPhone);
    const customerEmail = input.customerEmail ? sanitizePlainText(input.customerEmail).toLowerCase() : null;
    const preferredStore = sanitizePlainText(input.preferredStore);
    const storeId = input.storeId ? sanitizePlainText(input.storeId) : null;
    const subject = sanitizePlainText(input.subject);
    const notes = input.notes ? sanitizePlainText(input.notes, { multiline: true }) : null;
    const conversationLog = input.conversationLog ?? [];
    const incomingPhoneDigits = normalizePhoneDigits(customerPhone);

    try {
      // Se já existe um lead para esta sessão (publicId), só atualiza se o telefone normalizado coincidir (previne IDOR)
      if (cleanPublicId && typeof this.prisma.crmLead.findUnique === 'function') {
        const existing = await this.prisma.crmLead.findUnique({
          where: { publicId },
        });
        if (existing) {
          if (normalizePhoneDigits(existing.customerPhone) !== incomingPhoneDigits) {
            throw new ForbiddenException('LEAD_SESSION_MISMATCH');
          }
          return await this.prisma.crmLead.update({
            where: { publicId },
            data: {
              customerName,
              customerPhone,
              customerEmail: customerEmail || existing.customerEmail,
              preferredStore,
              storeId: storeId || existing.storeId,
              subject,
              notes: notes || existing.notes,
              conversationLog: (conversationLog ?? []) as unknown as Prisma.InputJsonValue,
            },
            include: leadInclude,
          });
        }
      }

      const created = await this.prisma.crmLead.create({
        data: {
          publicId,
          customerName,
          customerPhone,
          customerEmail,
          preferredStore,
          storeId,
          subject,
          notes,
          conversationLog: (conversationLog ?? []) as unknown as Prisma.InputJsonValue,
          stage: LeadStage.NEW,
          origin: 'chat-norti',
        },
        include: leadInclude,
      });

      return created;
    } catch (error) {
      if (error instanceof ForbiddenException) throw error;
      this.logger.warn(`Prisma lead save failed, falling back to in-memory store: ${(error as Error).message}`);
      const existingMem = Array.from(this.memoryLeads.values()).find(
        (l) => l.publicId === publicId
      );
      if (existingMem) {
        if (normalizePhoneDigits(existingMem.customerPhone) !== incomingPhoneDigits) {
          throw new ForbiddenException('LEAD_SESSION_MISMATCH');
        }
        existingMem.customerName = customerName;
        existingMem.customerPhone = customerPhone;
        existingMem.preferredStore = preferredStore;
        existingMem.storeId = storeId || existingMem.storeId;
        existingMem.subject = subject;
        existingMem.conversationLog = conversationLog;
        existingMem.updatedAt = new Date();
        return existingMem;
      }
      const fallback: InMemoryLead = {
        id: `local-${Date.now()}`,
        publicId,
        customerName,
        customerPhone,
        customerEmail,
        preferredStore,
        storeId,
        subject,
        stage: LeadStage.NEW,
        origin: 'chat-norti',
        conversationLog,
        notes,
        createdAt: new Date(),
        updatedAt: new Date(),
        leadNotes: [],
      };
      this.memoryLeads.set(fallback.id, fallback);
      return fallback;
    }
  }

  async getLeadSession(params: { publicId?: string; phone?: string }) {
    const cleanPublicId = params.publicId?.trim();
    const cleanPhone = params.phone?.replace(/\D/g, '');

    try {
      if (cleanPublicId && typeof this.prisma.crmLead.findUnique === 'function') {
        const byPublicId = await this.prisma.crmLead.findUnique({
          where: { publicId: cleanPublicId },
        });
        if (byPublicId) return byPublicId;
      }

      if (cleanPhone && cleanPhone.length >= 8 && typeof this.prisma.crmLead.findMany === 'function') {
        const matches = await this.prisma.crmLead.findMany({
          where: {
            customerPhone: { contains: cleanPhone.slice(-8) },
          },
          orderBy: { updatedAt: 'desc' },
          take: 1,
        });
        if (matches.length > 0) return matches[0];
      }
    } catch {
      // Fallback para memória
    }

    if (cleanPublicId) {
      const mem = Array.from(this.memoryLeads.values()).find((l) => l.publicId === cleanPublicId);
      if (mem) return mem;
    }
    if (cleanPhone && cleanPhone.length >= 8) {
      const mem = Array.from(this.memoryLeads.values()).find((l) =>
        l.customerPhone.replace(/\D/g, '').endsWith(cleanPhone.slice(-8))
      );
      if (mem) return mem;
    }
    return null;
  }

  /**
   * Garante que cotações antigas (sem crmLeadId) também apareçam automaticamente
   * como leads no funil do CRM com a cotação vinculada dentro do card/ficha.
   */
  private async syncOrphanQuotesToLeads() {
    if (
      !this.prisma.quote ||
      typeof this.prisma.quote.findMany !== 'function' ||
      typeof this.prisma.crmLead.create !== 'function'
    ) {
      return;
    }

    try {
      const orphans = await this.prisma.quote.findMany({
        where: { crmLeadId: null },
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: { items: { orderBy: { createdAt: 'asc' }, take: 1 } },
      });

      for (const quote of orphans) {
        const resolvedStore = resolveStoreFromQuote({ notes: quote.notes });
        const phoneTail = quote.customerPhone.replace(/\D/g, '').slice(-8);
        const existingLead =
          phoneTail.length >= 8 && typeof this.prisma.crmLead.findFirst === 'function'
            ? await this.prisma.crmLead.findFirst({
                where: { customerPhone: { contains: phoneTail } },
                orderBy: { updatedAt: 'desc' },
              })
            : null;

        let leadId = existingLead?.id;
        if (!leadId) {
          const createdLead = await this.prisma.crmLead.create({
            data: {
              customerName: quote.customerName,
              customerPhone: quote.customerPhone,
              customerEmail: quote.customerEmail,
              preferredStore: resolvedStore.preferredStore,
              storeId: resolvedStore.storeId,
              subject: formatQuoteLeadSubject(quote.itemsCount, quote.items[0]?.productName),
              stage: mapQuoteStatusToLeadStage(quote.status),
              origin: 'cotacao-site',
              notes: quote.notes,
              createdAt: quote.createdAt,
            },
          });
          leadId = createdLead.id;
        }

        await this.prisma.quote.update({
          where: { id: quote.id },
          data: { crmLeadId: leadId },
        });
      }
    } catch (error) {
      this.logger.warn(`Orphan quote sync skipped: ${(error as Error).message}`);
    }
  }

  async listLeads(query: ListCrmLeadsQueryDto) {
    const page = Math.max(1, query.page ?? 1);
    const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 50));
    const skip = (page - 1) * pageSize;

    try {
      await this.syncOrphanQuotesToLeads();

      const where: Prisma.CrmLeadWhereInput = {};
      const andConditions: Prisma.CrmLeadWhereInput[] = [];

      if (query.stage) {
        where.stage = query.stage;
      }
      if (query.origin === 'QUOTE') {
        andConditions.push({
          OR: [{ quotes: { some: {} } }, { origin: 'cotacao-site' }],
        });
      } else if (query.origin === 'CHAT') {
        andConditions.push({
          origin: 'chat-norti',
          quotes: { none: {} },
        });
      }
      if (query.storeId && query.storeId !== 'ALL') {
        andConditions.push({
          OR: [
            { storeId: query.storeId },
            { preferredStore: { contains: query.storeId, mode: 'insensitive' } },
          ],
        });
      }
      if (query.search?.trim()) {
        const term = query.search.trim();
        andConditions.push({
          OR: [
            { customerName: { contains: term, mode: 'insensitive' } },
            { customerPhone: { contains: term, mode: 'insensitive' } },
            { subject: { contains: term, mode: 'insensitive' } },
            { preferredStore: { contains: term, mode: 'insensitive' } },
            { quotes: { some: { publicId: { contains: term, mode: 'insensitive' } } } },
            { quotes: { some: { companyName: { contains: term, mode: 'insensitive' } } } },
          ],
        });
      }
      if (andConditions.length === 1) {
        Object.assign(where, andConditions[0]);
      } else if (andConditions.length > 1) {
        where.AND = andConditions;
      }

      const [items, total, countsByStage] = await Promise.all([
        this.prisma.crmLead.findMany({
          where,
          include: leadInclude,
          orderBy: { createdAt: 'desc' },
          skip,
          take: pageSize,
        }),
        this.prisma.crmLead.count({ where }),
        this.prisma.crmLead.groupBy({
          by: ['stage'],
          _count: { _all: true },
        }),
      ]);

      const counts: Record<string, number> = {
        NEW: 0,
        CONTACTED: 0,
        IN_PROGRESS: 0,
        WON: 0,
        LOST: 0,
      };
      for (const entry of countsByStage) {
        counts[entry.stage] = entry._count._all;
      }

      return {
        items,
        total,
        page,
        pageSize,
        counts,
      };
    } catch (error) {
      this.logger.warn(`Prisma listLeads failed, returning in-memory items: ${(error as Error).message}`);
      let all = Array.from(this.memoryLeads.values());
      if (query.stage) {
        all = all.filter((l) => l.stage === query.stage);
      }
      if (query.storeId && query.storeId !== 'ALL') {
        all = all.filter((l) => l.storeId === query.storeId || l.preferredStore.includes(query.storeId!));
      }
      if (query.search?.trim()) {
        const term = query.search.trim().toLowerCase();
        all = all.filter(
          (l) =>
            l.customerName.toLowerCase().includes(term) ||
            l.customerPhone.toLowerCase().includes(term) ||
            l.subject.toLowerCase().includes(term)
        );
      }

      const counts: Record<string, number> = {
        NEW: 0,
        CONTACTED: 0,
        IN_PROGRESS: 0,
        WON: 0,
        LOST: 0,
      };
      for (const l of this.memoryLeads.values()) {
        counts[l.stage] = (counts[l.stage] || 0) + 1;
      }

      const total = all.length;
      const paginated = all.slice(skip, skip + pageSize);
      return {
        items: paginated,
        total,
        page,
        pageSize,
        counts,
      };
    }
  }

  async updateLeadStage(id: string, stage: LeadStage) {
    try {
      const updated = await this.prisma.crmLead.update({
        where: { id },
        data: { stage },
        include: leadInclude,
      });
      return updated;
    } catch {
      const mem = this.memoryLeads.get(id);
      if (mem) {
        mem.stage = stage;
        mem.updatedAt = new Date();
        return mem;
      }
      throw new NotFoundException('LEAD_NOT_FOUND');
    }
  }

  async addNote(id: string, dto: AddLeadNoteDto) {
    const authorName = dto.authorName ? sanitizePlainText(dto.authorName) : 'Equipe Comercial';
    const content = sanitizePlainText(dto.content, { multiline: true });
    try {
      const note = await this.prisma.crmLeadNote.create({
        data: {
          leadId: id,
          content,
          authorName,
        },
      });
      return note;
    } catch {
      const mem = this.memoryLeads.get(id);
      if (mem) {
        const newNote = {
          id: `note-${Date.now()}`,
          leadId: id,
          authorName,
          content,
          createdAt: new Date(),
        };
        mem.leadNotes.unshift(newNote);
        return newNote;
      }
      throw new NotFoundException('LEAD_NOT_FOUND');
    }
  }
}
