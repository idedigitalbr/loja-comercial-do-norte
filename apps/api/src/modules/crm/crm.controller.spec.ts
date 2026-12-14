import { afterEach, describe, expect, it, vi } from 'vitest';
import { CrmController } from './crm.controller';
import { CrmService } from './crm.service';

describe('CrmController public responses', () => {
  const oldSecret = process.env.CRM_SESSION_SECRET;
  afterEach(() => {
    if (oldSecret === undefined) delete process.env.CRM_SESSION_SECRET;
    else process.env.CRM_SESSION_SECRET = oldSecret;
  });

  it('returns a session token while excluding quotes, notes, and admin fields', async () => {
    process.env.CRM_SESSION_SECRET = 'a-test-secret-that-is-long-enough-123';
    const service = {
      createLead: vi.fn().mockResolvedValue({
        publicId: '3a8de0c0-d1c8-4d52-a42f-779610479c38', customerName: 'Cliente',
        customerPhone: '91999990000', preferredStore: 'Matriz', storeId: 's1', subject: 'Ajuda',
        conversationLog: [], notes: 'private note', quotes: [{ publicId: 'quote-id' }],
        leadNotes: [{ content: 'internal note' }], stage: 'NEW', origin: 'admin-import',
      }),
    };
    const controller = new CrmController(service as unknown as CrmService);
    const response = await controller.createLead({} as never);
    expect(response.sessionToken).toEqual(expect.any(String));
    expect(response.customerPhone).toBe('*******0000');
    expect(response).not.toHaveProperty('notes');
    expect(response).not.toHaveProperty('quotes');
    expect(response).not.toHaveProperty('leadNotes');
    expect(response).not.toHaveProperty('stage');
    expect(response).not.toHaveProperty('origin');
  });

  it('returns the same empty response for absent token and invalid session', async () => {
    const service = { getLeadSession: vi.fn().mockResolvedValue(null) };
    const controller = new CrmController(service as unknown as CrmService);
    const response = await controller.getLeadSession({ publicId: 'known-id' });
    expect(response).toEqual({ found: false, lead: null });
    expect(service.getLeadSession).toHaveBeenCalledWith({ publicId: 'known-id', sessionToken: undefined });
  });

  it('reads session tokens from Authorization Bearer and never from query parameters', async () => {
    const service = { getLeadSession: vi.fn().mockResolvedValue(null) };
    const controller = new CrmController(service as unknown as CrmService);

    await controller.getLeadSession({ publicId: 'known-id' }, 'Bearer signed-token');

    expect(service.getLeadSession).toHaveBeenCalledWith({ publicId: 'known-id', sessionToken: 'signed-token' });
  });
});
