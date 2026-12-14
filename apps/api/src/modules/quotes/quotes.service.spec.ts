import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QUOTE_ACCESS_TTL_SECONDS_FOR_TESTS, signQuoteAccessToken, verifyQuoteAccessToken } from './quote-access-token';
import { CreateQuoteDto, QuotesController } from './quotes.controller';
import { QuotesService } from './quotes.service';

function buildService(options: { variants?: unknown[]; existingKey?: unknown } = {}) {
  const variants = options.variants ?? [{
    id: 'variant-1',
    sku: 'DEMO-COP-300',
    priceCents: 890,
    product: { name: 'Copo Descartável 300 ml', slug: 'copo-descartavel-300ml', images: [{ path: 'uploads/seed-copo/960.webp' }] },
  }];

  const transaction = {
    $executeRaw: vi.fn().mockResolvedValue(1),
    idempotencyKey: {
      findUnique: vi.fn().mockResolvedValue(options.existingKey ?? null),
      create: vi.fn().mockResolvedValue({}),
    },
    quote: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => ({
        id: 'quote-1',
        publicId: 'pub-1',
        ...data,
      })),
      findUnique: vi.fn(),
    },
  };
  const prisma = {
    productVariant: { findMany: vi.fn().mockResolvedValue(variants) },
    $transaction: vi.fn(async (callback: (client: typeof transaction) => Promise<unknown>) => callback(transaction)),
  };
  const notifications = { enqueue: vi.fn().mockResolvedValue(null) };
  const service = new QuotesService(prisma as never, notifications as never);
  return { service, prisma, transaction, notifications };
}

describe('QuotesService', () => {
  it('calcula preços e totais no servidor, ignorando qualquer valor do cliente', async () => {
    const { service, transaction } = buildService();

    await service.create({
      customerName: 'Ana Souza',
      customerPhone: '(91) 90000-0000',
      items: [{ variantId: 'variant-1', quantity: 2 }],
    });

    const data = transaction.quote.create.mock.calls[0][0].data as any;
    expect(data.customerPhone).toBe('91900000000');
    expect(data.subtotalCents).toBe(1780);
    expect(data.itemsCount).toBe(2);
    expect(data.items.create).toEqual([
      expect.objectContaining({ variantId: 'variant-1', unitPriceCents: 890, totalCents: 1780, sku: 'DEMO-COP-300' }),
    ]);
    expect(data.events.create).toEqual(expect.objectContaining({ toStatus: 'REQUESTED' }));
  });

  it('agrupa itens repetidos do mesmo produto', async () => {
    const { service, transaction } = buildService();

    await service.create({
      customerName: 'Ana Souza',
      customerPhone: '91900000000',
      items: [{ variantId: 'variant-1', quantity: 1 }, { variantId: 'variant-1', quantity: 3 }],
    });

    const data = transaction.quote.create.mock.calls[0][0].data as any;
    expect(data.items.create).toHaveLength(1);
    expect(data.items.create[0].quantity).toBe(4);
    expect(data.subtotalCents).toBe(3560);
  });

  it('recusa cotação com produto inexistente ou fora do catálogo público', async () => {
    const { service } = buildService({ variants: [] });

    await expect(service.create({
      customerName: 'Ana Souza',
      customerPhone: '91900000000',
      items: [{ variantId: 'variant-1', quantity: 1 }],
    })).rejects.toThrowError(/QUOTE_ITEM_UNAVAILABLE/);
  });

  it('recusa cotação vazia e telefone inválido', async () => {
    const { service } = buildService();

    await expect(service.create({ customerName: 'Ana', customerPhone: '91900000000', items: [] }))
      .rejects.toThrowError(/QUOTE_EMPTY/);
    await expect(service.create({ customerName: 'Ana', customerPhone: '123', items: [{ variantId: 'variant-1', quantity: 1 }] }))
      .rejects.toThrowError(/INVALID_QUOTE_PHONE/);
  });

  it('é idempotente: a mesma chave devolve a cotação já criada', async () => {
    const { service, transaction } = buildService({
      existingKey: { scope: 'quote:91900000000', responseJson: { quotePublicId: 'pub-existente' } },
    });
    transaction.quote.findUnique.mockResolvedValue({ publicId: 'pub-existente', status: 'REQUESTED' });

    const quote = await service.create({
      customerName: 'Ana Souza',
      customerPhone: '91900000000',
      idempotencyKey: 'chave-1',
      items: [{ variantId: 'variant-1', quantity: 1 }],
    });

    expect(quote).toEqual(expect.objectContaining({ publicId: 'pub-existente' }));
    expect(transaction.quote.create).not.toHaveBeenCalled();
  });

  it('bloqueia transição de estado inválida', async () => {
    const prisma = {
      $transaction: vi.fn(async (callback: (client: unknown) => Promise<unknown>) => callback({
        quote: { findUnique: vi.fn().mockResolvedValue({ id: 'quote-1', status: 'WON' }), update: vi.fn() },
        quoteEvent: { create: vi.fn() },
      })),
    };
    const service = new QuotesService(prisma as never);

    await expect(service.transition('quote-1', 'REQUESTED')).rejects.toThrowError(/INVALID_QUOTE_TRANSITION/);
  });

  it('cria e vincula um CrmLead automaticamente ao registrar uma cotação e sincroniza estágio ao avançar', async () => {
    const crmLeadCreate = vi.fn().mockResolvedValue({ id: 'lead-created-1' });
    const crmLeadFindFirst = vi.fn().mockResolvedValue(null);
    const crmLeadUpdate = vi.fn().mockResolvedValue({ id: 'lead-created-1' });
    const quoteCreate = vi.fn(async ({ data }: { data: Record<string, unknown> }) => ({
      id: 'quote-1',
      publicId: 'pub-crm-1',
      ...data,
    }));

    const tx = {
      $executeRaw: vi.fn().mockResolvedValue(1),
      idempotencyKey: { findUnique: vi.fn().mockResolvedValue(null), create: vi.fn().mockResolvedValue({}) },
      crmLead: { findFirst: crmLeadFindFirst, create: crmLeadCreate, update: crmLeadUpdate },
      quote: {
        create: quoteCreate,
        findUnique: vi.fn().mockResolvedValue({ id: 'quote-1', status: 'REQUESTED', crmLeadId: 'lead-created-1' }),
        update: vi.fn().mockResolvedValue({ id: 'quote-1', publicId: 'pub-crm-1', status: 'IN_REVIEW', crmLeadId: 'lead-created-1', customerName: 'Ana', customerEmail: null }),
      },
      quoteEvent: { create: vi.fn().mockResolvedValue({}) },
    };

    const prisma = {
      productVariant: {
        findMany: vi.fn().mockResolvedValue([{
          id: 'variant-1',
          sku: 'CX-PIZ-35',
          priceCents: null,
          product: { name: 'Caixa Pizza 35cm', slug: 'caixa-pizza-35', images: [] },
        }]),
      },
      $transaction: vi.fn(async (callback: (client: typeof tx) => Promise<unknown>) => callback(tx)),
    };
    const service = new QuotesService(prisma as never);

    await service.create({
      customerName: 'Ana Souza',
      customerPhone: '(91) 98888-7777',
      storeId: 'loja-sao-bras',
      preferredStore: 'Matriz São Brás',
      items: [{ variantId: 'variant-1', quantity: 5 }],
    });

    expect(crmLeadCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        customerName: 'Ana Souza',
        preferredStore: 'Matriz São Brás',
        storeId: 'loja-sao-bras',
        origin: 'cotacao-site',
        stage: 'NEW',
      }),
    }));
    expect(quoteCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ crmLeadId: 'lead-created-1' }),
    }));

    await service.transition('quote-1', 'IN_REVIEW' as never, { actorId: 'admin-1' });
    expect(crmLeadUpdate).toHaveBeenCalledWith({
      where: { id: 'lead-created-1' },
      data: { stage: 'IN_PROGRESS' },
    });
  });

  describe('token assinado público e validação de CPF/CNPJ', () => {
    const previousCookieSecret = process.env.COOKIE_SECRET;
    const previousQuoteSecret = process.env.QUOTE_ACCESS_SECRET;

    beforeEach(() => {
      process.env.COOKIE_SECRET = '1234567890abcdef';
      delete process.env.QUOTE_ACCESS_SECRET;
    });

    afterEach(() => {
      if (previousCookieSecret === undefined) delete process.env.COOKIE_SECRET;
      else process.env.COOKIE_SECRET = previousCookieSecret;
      if (previousQuoteSecret === undefined) delete process.env.QUOTE_ACCESS_SECRET;
      else process.env.QUOTE_ACCESS_SECRET = previousQuoteSecret;
    });

    it('retorna accessToken na criação da cotação e aceita consulta com Bearer ou query ?token=', async () => {
      const { service } = buildService();
      const created = await service.create({
        customerName: 'Ana Souza',
        customerPhone: '(91) 98888-7777',
        document: '529.982.247-25',
        items: [{ variantId: 'variant-1', quantity: 1 }],
      });

      expect(created?.accessToken).toBeTruthy();
      const token = created!.accessToken!;

      const prismaFind = {
        quote: {
          findUnique: vi.fn().mockResolvedValue({
            publicId: 'pub-1',
            status: 'REQUESTED',
            customerName: 'Ana Souza',
            customerPhone: '91988887777',
            companyName: 'Padaria Norte',
            itemsCount: 1,
            subtotalCents: 890,
            notes: 'Entrega urgente',
            createdAt: new Date('2026-12-14T12:00:00Z'),
            answeredAt: null,
            items: [],
          }),
        },
      };
      const readService = new QuotesService(prismaFind as never);
      const controller = new QuotesController(readService);

      const viaBearer = await controller.get('pub-1', `Bearer ${token}`, undefined);
      expect(viaBearer.customerName).toBe('Ana Souza');
      expect(viaBearer.customerPhone).toBe('*******7777');

      const viaQuery = await controller.get('pub-1', undefined, token);
      expect(viaQuery.publicId).toBe('pub-1');
    });

    it('bloqueia getPublic com token ausente, adulterado, expirado ou de outro publicId sem consultar/vazar PII', async () => {
      const findUnique = vi.fn();
      const service = new QuotesService({ quote: { findUnique } } as never);
      const now = Date.now();
      const validToken = signQuoteAccessToken('pub-1', now)!;
      const expiredToken = signQuoteAccessToken('pub-1', now - (QUOTE_ACCESS_TTL_SECONDS_FOR_TESTS + 60) * 1000)!;
      const tamperedToken = `${validToken.slice(0, -1)}${validToken.endsWith('a') ? 'b' : 'a'}`;

      await expect(service.getPublic('pub-1', undefined)).rejects.toBeInstanceOf(UnauthorizedException);
      await expect(service.getPublic('pub-1', '')).rejects.toBeInstanceOf(UnauthorizedException);
      await expect(service.getPublic('pub-1', tamperedToken)).rejects.toBeInstanceOf(UnauthorizedException);
      await expect(service.getPublic('pub-1', expiredToken)).rejects.toBeInstanceOf(UnauthorizedException);
      await expect(service.getPublic('pub-2', validToken)).rejects.toBeInstanceOf(UnauthorizedException);
      expect(findUnique).not.toHaveBeenCalled();

      expect(verifyQuoteAccessToken(validToken, 'pub-1', now)).toBe(true);
      expect(verifyQuoteAccessToken(validToken, 'pub-2', now)).toBe(false);
    });

    it('rejeita CPF/CNPJ inválido no service e no DTO de cotação', async () => {
      const { service } = buildService();
      await expect(
        service.create({
          customerName: 'Ana Souza',
          customerPhone: '91988887777',
          document: '123.456.789-00',
          items: [{ variantId: 'variant-1', quantity: 1 }],
        }),
      ).rejects.toBeInstanceOf(BadRequestException);

      const invalidDto = plainToInstance(CreateQuoteDto, {
        customerName: 'Ana Souza',
        customerPhone: '(91) 98888-7777',
        document: '11.222.333/0001-99',
        items: [{ variantId: 'variant-1', quantity: 1 }],
      });
      const errors = await validate(invalidDto);
      expect(errors.some((e) => e.property === 'document')).toBe(true);

      const validDto = plainToInstance(CreateQuoteDto, {
        customerName: 'Ana Souza',
        customerPhone: '(91) 98888-7777',
        document: '11.222.333/0001-81',
        items: [{ variantId: 'variant-1', quantity: 1 }],
      });
      expect(await validate(validDto)).toHaveLength(0);
    });
  });
});
