import { afterEach, describe, expect, it, vi } from 'vitest';
import { CrmService } from './crm.service';
import { CreateCrmLeadDto } from './crm.types';
import { signCrmSessionToken, verifyCrmSessionToken } from './crm-session-token';

const UUID = '3a8de0c0-d1c8-4d52-a42f-779610479c38';
const lead = {
  id: 'db-id', publicId: UUID, customerName: 'Cliente', customerPhone: '91999990000',
  customerEmail: null, preferredStore: 'Matriz', storeId: null, subject: 'Ajuda',
  stage: 'NEW', origin: 'chat-norti', conversationLog: [], notes: 'privado',
  leadNotes: [{ content: 'admin' }], quotes: [{ publicId: 'quote-secret' }],
};

function makeService(existing: unknown = lead) {
  const prisma = {
    crmLead: {
      findUnique: vi.fn().mockResolvedValue(existing),
      update: vi.fn().mockResolvedValue({ ...lead, customerName: 'Atualizado' }),
      create: vi.fn().mockImplementation(({ data }) => Promise.resolve({ ...lead, ...data })),
    },
  };
  return { service: new CrmService(prisma as never), prisma };
}

const input: CreateCrmLeadDto = {
  publicId: UUID, customerName: 'Alterado', customerPhone: '91911112222',
  preferredStore: 'Matriz', subject: 'Ajuda',
};

describe('CRM public session security', () => {
  const previousSecret = process.env.CRM_SESSION_SECRET;
  const previousCookieSecret = process.env.COOKIE_SECRET;
  afterEach(() => {
    if (previousSecret === undefined) delete process.env.CRM_SESSION_SECRET;
    else process.env.CRM_SESSION_SECRET = previousSecret;
    if (previousCookieSecret === undefined) delete process.env.COOKIE_SECRET;
    else process.env.COOKIE_SECRET = previousCookieSecret;
  });

  it('denies predictable publicId alone for reads and writes', async () => {
    process.env.CRM_SESSION_SECRET = 'a-test-secret-that-is-long-enough-123';
    const { service, prisma } = makeService();

    await expect(service.getLeadSession({ publicId: UUID })).resolves.toBeNull();
    const result = await service.createLead(input);

    expect(prisma.crmLead.update).not.toHaveBeenCalled();
    expect(prisma.crmLead.create).toHaveBeenCalledOnce();
    expect(result.publicId).not.toBe(UUID);
    expect(result.publicId).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it('rejects malformed, tampered, and expired tokens without querying lead data', async () => {
    process.env.CRM_SESSION_SECRET = 'a-test-secret-that-is-long-enough-123';
    const { service, prisma } = makeService();
    const expired = signCrmSessionToken(UUID, Date.now() - 31 * 24 * 60 * 60 * 1000)!;

    expect(verifyCrmSessionToken('invalid', UUID)).toBe(false);
    expect(verifyCrmSessionToken(expired, UUID)).toBe(false);
    await expect(service.getLeadSession({ publicId: UUID, sessionToken: 'invalid' })).resolves.toBeNull();
    await expect(service.getLeadSession({ publicId: UUID, sessionToken: expired })).resolves.toBeNull();
    expect(prisma.crmLead.findUnique).not.toHaveBeenCalled();
    await service.createLead({ ...input, sessionToken: 'tampered' });
    await service.createLead({ ...input, sessionToken: expired });
    expect(prisma.crmLead.findUnique).not.toHaveBeenCalled();
    expect(prisma.crmLead.update).not.toHaveBeenCalled();
  });

  it('accepts a valid session token for read and update round-trip', async () => {
    process.env.CRM_SESSION_SECRET = 'a-test-secret-that-is-long-enough-123';
    const token = signCrmSessionToken(UUID)!;
    const { service, prisma } = makeService();

    await expect(service.getLeadSession({ publicId: UUID, sessionToken: token })).resolves.toMatchObject({ publicId: UUID });
    const updated = await service.createLead({ ...input, sessionToken: token });

    expect(prisma.crmLead.update).toHaveBeenCalledOnce();
    expect(updated.customerName).toBe('Atualizado');
  });

  it('generates a cryptographic UUID when the supplied identifier is not a UUID', async () => {
    process.env.CRM_SESSION_SECRET = 'a-test-secret-that-is-long-enough-123';
    const { service, prisma } = makeService(null);
    await service.createLead({ ...input, publicId: 'lead-123' });
    const generatedId = prisma.crmLead.create.mock.calls[0][0].data.publicId;
    expect(generatedId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });

  it('uses a COOKIE_SECRET at the 16-character minimum accepted by the environment schema', () => {
    delete process.env.CRM_SESSION_SECRET;
    process.env.COOKIE_SECRET = '1234567890123456';

    const token = signCrmSessionToken(UUID);
    expect(token).toEqual(expect.any(String));
    expect(verifyCrmSessionToken(token ?? undefined, UUID)).toBe(true);
  });

  it('rejects a configured CRM_SESSION_SECRET shorter than its required 32 characters', () => {
    process.env.CRM_SESSION_SECRET = 'short-secret';
    process.env.COOKIE_SECRET = '1234567890123456';

    expect(signCrmSessionToken(UUID)).toBeNull();
    expect(verifyCrmSessionToken('any.token', UUID)).toBe(false);
  });
});
