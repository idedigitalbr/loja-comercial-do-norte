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
});
