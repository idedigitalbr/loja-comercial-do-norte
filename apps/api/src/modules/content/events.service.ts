import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, RecordStatus } from '@prisma/client';
import { sanitizePlainText } from '../../common/security/input-sanitization';
import { PrismaService } from '../database/prisma.service';
import { slugify } from './posts.service';

export type CreateEventInput = {
  title: string;
  slug?: string;
  subtitle?: string;
  description: string;
  posterUrl?: string;
  eventDate?: Date | string;
  eventDateText?: string;
  eventTime?: string;
  location?: string;
  locationAddress?: string;
  instructor?: string;
  badge?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  status?: RecordStatus;
  sortOrder?: number;
};

export type UpdateEventInput = Partial<CreateEventInput>;

@Injectable()
export class EventsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async listEvents(query: { status?: RecordStatus; search?: string } = {}) {
    const where: Prisma.EventWhereInput = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.search?.trim()) {
      const term = query.search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { subtitle: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
        { location: { contains: term, mode: 'insensitive' } },
        { instructor: { contains: term, mode: 'insensitive' } },
        { badge: { contains: term, mode: 'insensitive' } },
      ];
    }

    return this.prisma.event.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async getEventBySlug(slug: string) {
    const event = await this.prisma.event.findUnique({
      where: { slug },
    });

    if (!event) {
      throw new NotFoundException(`Evento "${slug}" não encontrado`);
    }

    return event;
  }

  async getEventById(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
    });

    if (!event) {
      throw new NotFoundException(`Evento id "${id}" não encontrado`);
    }

    return event;
  }

  async createEvent(input: CreateEventInput) {
    const cleanTitle = sanitizePlainText(input.title);
    const slug = (input.slug?.trim() ? slugify(input.slug) : slugify(cleanTitle)) || `evento-${Date.now()}`;
    return this.prisma.event.create({
      data: {
        title: cleanTitle,
        slug,
        subtitle: input.subtitle ? sanitizePlainText(input.subtitle) || null : null,
        description: sanitizePlainText(input.description, { multiline: true }),
        posterUrl: input.posterUrl ? sanitizePlainText(input.posterUrl) || null : null,
        eventDate: input.eventDate ? new Date(input.eventDate) : null,
        eventDateText: input.eventDateText ? sanitizePlainText(input.eventDateText) || null : null,
        eventTime: input.eventTime ? sanitizePlainText(input.eventTime) || null : null,
        location: input.location ? sanitizePlainText(input.location) || null : null,
        locationAddress: input.locationAddress ? sanitizePlainText(input.locationAddress) || null : null,
        instructor: input.instructor ? sanitizePlainText(input.instructor) || null : null,
        badge: input.badge ? sanitizePlainText(input.badge) || null : null,
        ctaLabel: (input.ctaLabel ? sanitizePlainText(input.ctaLabel) : '') || 'Inscreva-se Já!',
        ctaUrl: input.ctaUrl ? sanitizePlainText(input.ctaUrl) || null : null,
        status: input.status ?? RecordStatus.ACTIVE,
        sortOrder: input.sortOrder ?? 0,
      },
    });
  }

  async updateEvent(id: string, input: UpdateEventInput) {
    await this.getEventById(id);
    const data: Prisma.EventUpdateInput = {};

    if (input.title !== undefined) data.title = sanitizePlainText(input.title);
    if (input.slug !== undefined) data.slug = slugify(input.slug) || slugify(input.title ?? id);
    if (input.subtitle !== undefined) data.subtitle = input.subtitle ? sanitizePlainText(input.subtitle) || null : null;
    if (input.description !== undefined) data.description = sanitizePlainText(input.description, { multiline: true });
    if (input.posterUrl !== undefined) data.posterUrl = input.posterUrl ? sanitizePlainText(input.posterUrl) || null : null;
    if (input.eventDate !== undefined) data.eventDate = input.eventDate ? new Date(input.eventDate) : null;
    if (input.eventDateText !== undefined) data.eventDateText = input.eventDateText ? sanitizePlainText(input.eventDateText) || null : null;
    if (input.eventTime !== undefined) data.eventTime = input.eventTime ? sanitizePlainText(input.eventTime) || null : null;
    if (input.location !== undefined) data.location = input.location ? sanitizePlainText(input.location) || null : null;
    if (input.locationAddress !== undefined) data.locationAddress = input.locationAddress ? sanitizePlainText(input.locationAddress) || null : null;
    if (input.instructor !== undefined) data.instructor = input.instructor ? sanitizePlainText(input.instructor) || null : null;
    if (input.badge !== undefined) data.badge = input.badge ? sanitizePlainText(input.badge) || null : null;
    if (input.ctaLabel !== undefined) data.ctaLabel = input.ctaLabel ? sanitizePlainText(input.ctaLabel) || null : null;
    if (input.ctaUrl !== undefined) data.ctaUrl = input.ctaUrl ? sanitizePlainText(input.ctaUrl) || null : null;
    if (input.status !== undefined) data.status = input.status;
    if (input.sortOrder !== undefined) data.sortOrder = input.sortOrder;

    return this.prisma.event.update({
      where: { id },
      data,
    });
  }

  async archiveEvent(id: string) {
    await this.getEventById(id);
    return this.prisma.event.update({
      where: { id },
      data: { status: RecordStatus.ARCHIVED },
    });
  }

  async deleteEvent(id: string) {
    await this.getEventById(id);
    return this.prisma.event.delete({ where: { id } });
  }
}
