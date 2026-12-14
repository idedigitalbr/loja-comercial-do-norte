/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { AuthFlowCard } from './auth-flow-card';
import * as AuthModule from './auth-provider';

const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(() => ({
    push: mockPush,
    refresh: mockRefresh,
  })),
  useSearchParams: vi.fn(() => ({
    get: vi.fn((key: string) => (key === 'redirect' ? '/conta' : null)),
  })),
}));

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt: string; src: string }) => <img alt={alt} src={src} />,
}));

describe('AuthFlowCard', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const mockCheckEmail = vi.fn().mockResolvedValue({ exists: true });
  const mockLogin = vi.fn().mockResolvedValue({ ok: true, isAdmin: false });
  const mockRegister = vi.fn().mockResolvedValue({ ok: true });
  const mockUpdateProfile = vi.fn().mockResolvedValue({ ok: true });
  const mockChangePassword = vi.fn().mockResolvedValue({ ok: true });
  const mockLogout = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    mockPush.mockClear();
    mockRefresh.mockClear();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            smtpConfigured: false,
            passwordResetEnabled: false,
            accountSelfDeletionEnabled: false,
          }),
          { status: 200 },
        ),
      ),
    );

    vi.spyOn(AuthModule, 'useAuth').mockReturnValue({
      user: null,
      isAuthenticated: false,
      ready: true,
      checkEmail: mockCheckEmail,
      login: mockLogin,
      register: mockRegister,
      updateProfile: mockUpdateProfile,
      changePassword: mockChangePassword,
      logout: mockLogout,
    });
  });

  it('renders "Esqueci minha senha" without simulated captcha or dev credentials', () => {
    render(<AuthFlowCard />);
    expect(screen.getByText('Esqueci minha senha')).toBeTruthy();
    expect(screen.queryByText('Ver Senhas')).toBeNull();
    expect(screen.queryByText('Não sou um robô')).toBeNull();
    expect(screen.getByText('SSL 256-Bit Criptografado')).toBeTruthy();
  });

  it('shows honest support notice when passwordResetEnabled is false in capabilities', async () => {
    render(<AuthFlowCard />);
    fireEvent.click(screen.getByText('Esqueci minha senha'));

    await waitFor(() => {
      expect(screen.getByText(/Recuperação automática por e-mail indisponível/i)).toBeTruthy();
    });
    expect(screen.queryByRole('button', { name: /Enviar link de recuperação/i })).toBeNull();
  });

  it('submits real forgot-password request when passwordResetEnabled is true', async () => {
    vi.mocked(fetch).mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/v1/auth/capabilities')) {
        return new Response(
          JSON.stringify({
            smtpConfigured: true,
            passwordResetEnabled: true,
            accountSelfDeletionEnabled: false,
          }),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });

    render(<AuthFlowCard />);
    fireEvent.click(screen.getByText('Esqueci minha senha'));

    const forgotInput = await screen.findByLabelText('E-mail');
    fireEvent.change(forgotInput, { target: { value: 'cliente@exemplo.com' } });
    fireEvent.submit(forgotInput.closest('form')!);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/v1/auth/forgot-password',
        expect.objectContaining({ method: 'POST' }),
      );
      expect(screen.getByText(/Solicitação registrada!/i)).toBeTruthy();
    });
  });

  it('renders ADM EDITOR badge and link to Painel Administrativo when already authenticated as admin', () => {
    vi.spyOn(AuthModule, 'useAuth').mockReturnValue({
      user: {
        id: 'admin-1',
        email: 'admin@admin.com',
        firstName: 'Victor',
        fullName: 'Victor Williames',
        roles: ['ADMIN'],
        isAdmin: true,
      },
      isAuthenticated: true,
      ready: true,
      checkEmail: mockCheckEmail,
      login: mockLogin,
      register: mockRegister,
      updateProfile: mockUpdateProfile,
      changePassword: mockChangePassword,
      logout: mockLogout,
    });

    render(<AuthFlowCard />);
    expect(screen.getByText('ADM EDITOR')).toBeTruthy();
    expect(screen.getByText('Acessar Painel Administrativo')).toBeTruthy();
  });

  it('bloqueia open redirect em ?redirect= externo após autenticação', async () => {
    mockCheckEmail.mockResolvedValueOnce({ exists: true });
    mockLogin.mockResolvedValueOnce({ ok: true, isAdmin: false });
    const navMod = await import('next/navigation');
    vi.mocked(navMod.useSearchParams).mockReturnValueOnce({
      get: vi.fn((key: string) => (key === 'redirect' ? 'https://evil.example/phish' : null)),
    } as never);

    render(<AuthFlowCard />);
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'cliente@exemplo.com' } });
    fireEvent.submit(screen.getByLabelText('E-mail').closest('form')!);

    const passInput = await screen.findByLabelText(/Senha/i);
    fireEvent.change(passInput, { target: { value: 'SenhaForte123!' } });
    fireEvent.submit(passInput.closest('form')!);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/');
    });
  });
});
