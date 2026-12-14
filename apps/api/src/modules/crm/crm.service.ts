import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { LeadStage, Prisma } from '@prisma/client';
import { sanitizePlainText } from '../../common/security/input-sanitization';
import { PrismaService } from '../database/prisma.service';
import { AddLeadNoteDto, CreateCrmLeadDto, ListCrmLeadsQueryDto } from './crm.types';
import { formatQuoteLeadSubject, mapQuoteStatusToLeadStage, resolveStoreFromQuote } from './quote-lead-sync';
import { verifyCrmSessionToken } from './crm-session-token';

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
    const suppliedPublicId = input.publicId ? sanitizePlainText(input.publicId) : '';
    const validPublicId = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(suppliedPublicId);
    const hasAuthorizedSession = validPublicId && verifyCrmSessionToken(input.sessionToken, suppliedPublicId);
    const publicId = hasAuthorizedSession ? suppliedPublicId : randomUUID();
    const customerName = sanitizePlainText(input.customerName);
    const customerPhone = sanitizePlainText(input.customerPhone);
    const customerEmail = input.customerEmail ? sanitizePlainText(input.customerEmail).toLowerCase() : null;
    const preferredStore = sanitizePlainText(input.preferredStore);
    const storeId = input.storeId ? sanitizePlainText(input.storeId) : null;
    const subject = sanitizePlainText(input.subject);
    const notes = input.notes ? sanitizePlainText(input.notes, { multiline: true }) : null;
    const conversationLog = input.conversationLog ?? [];

    try {
      // Só consulta um lead existente depois de validar o token vinculado ao publicId.
      if (hasAuthorizedSession && typeof this.prisma.crmLead.findUnique === 'function') {
        const existing = await this.prisma.crmLead.findUnique({
          where: { publicId },
        });
        if (existing) {
          return await this.prisma.crmLead.update({
            where: { publicId },
            data: {
              customerName, customerPhone,
              customerEmail: customerEmail || existing.customerEmail,
              preferredStore, storeId: storeId || existing.storeId,
              subject, notes: notes || existing.notes,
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
      this.logger.warn(`Prisma lead save failed, falling back to in-memory store: ${(error as Error).message}`);
      const existingMem = hasAuthorizedSession
        ? Array.from(this.memoryLeads.values()).find((l) => l.publicId === publicId)
        : undefined;
      if (existingMem) {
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
        id: randomUUID(),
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

  async getLeadSession(params: { publicId?: string; sessionToken?: string }) {
    const cleanPublicId = params.publicId?.trim();
    if (!cleanPublicId || !verifyCrmSessionToken(params.sessionToken, cleanPublicId)) return null;

    try {
      if (cleanPublicId && typeof this.prisma.crmLead.findUnique === 'function') {
        const byPublicId = await this.prisma.crmLead.findUnique({
          where: { publicId: cleanPublicId },
        });
        if (byPublicId) return byPublicId;
      }

    } catch {
      // Fallback para memória
    }

    if (cleanPublicId) {
      const mem = Array.from(this.memoryLeads.values()).find((l) => l.publicId === cleanPublicId);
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
      if (!orphans.length) return;

      const phoneTails = orphans.map((quote) => quote.customerPhone.replace(/\D/g, '').slice(-8));
      const uniqueTails = Array.from(new Set(phoneTails.filter((tail) => tail.length >= 8)));

      const existingLeads =
        uniqueTails.length > 0 && typeof this.prisma.crmLead.findMany === 'function'
          ? await this.prisma.crmLead.findMany({
              where: {
                OR: uniqueTails.map((tail) => ({ customerPhone: { contains: tail } })),
              },
              orderBy: { updatedAt: 'desc' },
              select: { id: true, customerPhone: true },
            })
          : [];

      const leadIdByTail = new Map<string, string>();
      for (const tail of uniqueTails) {
        const match = existingLeads.find((lead) => lead.customerPhone.replace(/\D/g, '').includes(tail));
        if (match) {
          leadIdByTail.set(tail, match.id);
        }
      }

      const quoteIdsByLeadId = new Map<string, string[]>();
      const addQuoteForLead = (leadId: string, quoteId: string) => {
        const list = quoteIdsByLeadId.get(leadId);
        if (list) {
          list.push(quoteId);
        } else {
          quoteIdsByLeadId.set(leadId, [quoteId]);
        }
      };

      const pendingNewLeads = new Map<
        string,
        {
          data: {
            publicId: string;
            customerName: string;
            customerPhone: string;
            customerEmail: string | null;
            preferredStore: string;
            storeId: string | null;
            subject: string;
            stage: LeadStage;
            origin: string;
            notes: string | null;
            createdAt: Date;
          };
          quoteIds: string[];
        }
      >();

      orphans.forEach((quote, index) => {
        const phoneTail = phoneTails[index];
        const existingLeadId = phoneTail.length >= 8 ? leadIdByTail.get(phoneTail) : undefined;
        if (existingLeadId) {
          addQuoteForLead(existingLeadId, quote.id);
          return;
        }

        const groupKey = phoneTail.length >= 8 ? `tail:${phoneTail}` : `quote:${quote.id}`;
        const pending = pendingNewLeads.get(groupKey);
        if (pending) {
          pending.quoteIds.push(quote.id);
          return;
        }

        const resolvedStore = resolveStoreFromQuote({ notes: quote.notes });
        pendingNewLeads.set(groupKey, {
          data: {
            publicId: randomUUID(),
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
          quoteIds: [quote.id],
        });
      });

      const newLeadEntries = Array.from(pendingNewLeads.values());
      if (newLeadEntries.length > 0) {
        if (
          typeof this.prisma.crmLead.createMany === 'function' &&
          typeof this.prisma.crmLead.findMany === 'function'
        ) {
          await this.prisma.crmLead.createMany({
            data: newLeadEntries.map((entry) => entry.data),
          });
          const createdLeads = await this.prisma.crmLead.findMany({
            where: { publicId: { in: newLeadEntries.map((entry) => entry.data.publicId) } },
            select: { id: true, publicId: true },
          });
          const idByPublicId = new Map(createdLeads.map((lead) => [lead.publicId, lead.id]));
          for (const entry of newLeadEntries) {
            const leadId = idByPublicId.get(entry.data.publicId);
            if (leadId) {
              for (const quoteId of entry.quoteIds) {
                addQuoteForLead(leadId, quoteId);
              }
            }
          }
        } else {
          const createdLeads = await Promise.all(
            newLeadEntries.map((entry) => this.prisma.crmLead.create({ data: entry.data }))
          );
          createdLeads.forEach((createdLead, idx) => {
            for (const quoteId of newLeadEntries[idx].quoteIds) {
              addQuoteForLead(createdLead.id, quoteId);
            }
          });
        }
      }

      if (quoteIdsByLeadId.size > 0) {
        const updateOps: Prisma.PrismaPromise<unknown>[] =
          typeof this.prisma.quote.updateMany === 'function'
            ? Array.from(quoteIdsByLeadId.entries()).map(([leadId, quoteIds]) =>
                this.prisma.quote.updateMany({
                  where: { id: { in: quoteIds }, crmLeadId: null },
                  data: { crmLeadId: leadId },
                })
              )
            : Array.from(quoteIdsByLeadId.entries()).flatMap(([leadId, quoteIds]) =>
                quoteIds.map((quoteId) =>
                  this.prisma.quote.update({
                    where: { id: quoteId },
                    data: { crmLeadId: leadId },
                  })
                )
              );

        if (typeof this.prisma.$transaction === 'function') {
          await this.prisma.$transaction(updateOps);
        } else {
          await Promise.all(updateOps);
        }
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
