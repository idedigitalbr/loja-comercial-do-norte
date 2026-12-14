/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PrivacidadePage from '@/app/privacidade/page';
import TermosPage from '@/app/termos/page';
import { CookieConsentBanner, COOKIE_CONSENT_STORAGE_KEY } from './cookie-consent-banner';
import { SiteFooter } from './site-footer';

vi.mock('@/lib/api', () => ({
  getSiteConfig: vi.fn(async () => ({
    site: { siteName: 'Comercial do Norte' },
    legal: { approved: false },
  })),
}));

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt: string; src: string }) => <img alt={alt} src={src} />,
}));

describe('LGPD pages, CookieConsentBanner and SiteFooter links', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 })));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('PrivacidadePage renders awaiting-approval banner when legal data is missing/unapproved', async () => {
    const ui = await PrivacidadePage();
    render(ui);

    expect(screen.getByRole('heading', { name: /Política de Privacidade/i })).toBeTruthy();
    expect(screen.getByText(/Estrutura técnica aguardando aprovação jurídica oficial/i)).toBeTruthy();
    expect(screen.getAllByText(/Aguardando definição oficial/i).length).toBeGreaterThanOrEqual(3);
  });

  it('TermosPage renders awaiting-approval banner when legal data is missing/unapproved', async () => {
    const ui = await TermosPage();
    render(ui);

    expect(screen.getByRole('heading', { name: /Termos de Uso/i })).toBeTruthy();
    expect(screen.getByText(/Estrutura técnica aguardando aprovação jurídica oficial/i)).toBeTruthy();
  });

  it('CookieConsentBanner saves preferences locally and syncs with PATCH /api/v1/account/consent when logged in', async () => {
    localStorage.setItem('cn.auth_user.v1', JSON.stringify({ id: 'usr-1', email: 'cliente@exemplo.com' }));
    render(<CookieConsentBanner />);

    fireEvent.click(screen.getByRole('button', { name: /Aceitar todos/i }));

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY) || '{}');
      expect(saved).toMatchObject({ essential: true, analytics: true, preferences: true });
      expect(fetch).toHaveBeenCalledWith(
        '/api/v1/account/consent',
        expect.objectContaining({ method: 'PATCH', credentials: 'include' }),
      );
    });
  });

  it('SiteFooter links to /termos and /privacidade instead of /loja', () => {
    render(<SiteFooter site={{ siteName: 'Comercial do Norte' } as never} categories={[]} />);
    expect(screen.getByRole('link', { name: /Termos de Uso/i }).getAttribute('href')).toBe('/termos');
    expect(screen.getByRole('link', { name: /Privacidade \(LGPD\)/i }).getAttribute('href')).toBe('/privacidade');
  });
});
