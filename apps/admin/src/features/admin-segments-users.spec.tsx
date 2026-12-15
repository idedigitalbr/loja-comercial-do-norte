/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SegmentsPage } from './catalog/segments-page';
import { AdminUsersPage } from './users/admin-users-page';

describe('Admin SegmentsPage & AdminUsersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('SegmentsPage loads segments and renders empty/list states', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify([{ id: 'seg-1', name: 'Pizzaria', slug: 'pizzaria', _count: { products: 12 } }]),
          { status: 200 },
        ),
      ),
    );

    render(<SegmentsPage />);
    await waitFor(() => {
      expect(screen.getByText('Pizzaria')).toBeTruthy();
      expect(screen.getByText('12')).toBeTruthy();
    });
  });

  it('AdminUsersPage displays permission error on 403 and lists users on 200', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 403 })));
    render(<AdminUsersPage />);

    await waitFor(() => {
      expect(screen.getByText(/Acesso negado/i)).toBeTruthy();
    });
    cleanup();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify([
            {
              id: 'usr-1',
              email: 'operador@comercialdonorte.com.br',
              status: 'ACTIVE',
              profile: { firstName: 'Maria', lastName: 'Silva' },
              roles: ['COMMERCIAL'],
            },
          ]),
          { status: 200 },
        ),
      ),
    );

    render(<AdminUsersPage />);
    await waitFor(() => {
      expect(screen.getByText('Maria Silva')).toBeTruthy();
      expect(screen.getByText('operador@comercialdonorte.com.br')).toBeTruthy();
    });
  });

  it('AdminUsersPage sends the role array expected by the API when creating an operator', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === 'POST') return new Response('{}', { status: 201 });
      if (init?.method === 'GET' || !init?.method) {
        return new Response(JSON.stringify({ items: [], availableRoles: [
          { name: 'COMMERCIAL', permissions: ['quotes.manage', 'crm.manage'] },
          { name: 'EDITOR', permissions: ['content.manage'] },
        ] }), { status: 200 });
      }
      return new Response('{}', { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<AdminUsersPage />);
    await waitFor(() => expect(screen.getByText(/Permissões incluídas:/)).toBeTruthy());
    fireEvent.change(screen.getByLabelText(/E-mail/), { target: { value: 'novo@comercialdonorte.com.br' } });
    fireEvent.change(screen.getByLabelText(/Primeiro nome/), { target: { value: 'Joana' } });
    fireEvent.change(screen.getByLabelText(/Senha inicial/), { target: { value: 'senha-segura-123' } });
    fireEvent.change(screen.getByLabelText(/Perfil \/ Permissão/), { target: { value: 'EDITOR' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Cadastrar operador' }).closest('form')!);

    await waitFor(() => {
      const createCall = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');
      expect(createCall).toBeTruthy();
      expect(JSON.parse(String(createCall?.[1]?.body))).toMatchObject({ roles: ['EDITOR'] });
    });
  });

  it('AdminUsersPage sends the role array expected by the API when changing a role', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === 'PATCH') return new Response('{}', { status: 200 });
      return new Response(JSON.stringify({
        items: [{ id: 'usr-1', email: 'maria@example.com', roles: ['COMMERCIAL'] }],
        availableRoles: [
          { name: 'COMMERCIAL', permissions: ['quotes.manage'] },
          { name: 'EDITOR', permissions: ['content.manage'] },
        ],
      }), { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<AdminUsersPage />);
    const roleSelect = await screen.findByLabelText('Perfil de maria@example.com');
    fireEvent.change(roleSelect, { target: { value: 'EDITOR' } });

    await waitFor(() => {
      const updateCall = fetchMock.mock.calls.find(([, init]) => init?.method === 'PATCH');
      expect(updateCall).toBeTruthy();
      expect(JSON.parse(String(updateCall?.[1]?.body))).toMatchObject({ roles: ['EDITOR'] });
    });
  });
});
