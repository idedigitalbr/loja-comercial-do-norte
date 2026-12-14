/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ContatoSegurancaPage from './page';

const mockUpdateProfile = vi.fn().mockResolvedValue({ ok: true });
const mockChangePassword = vi.fn().mockResolvedValue({ ok: true });

let mockUserState = {
  id: 'usr-1',
  email: 'victor@loja.com',
  firstName: 'Victor',
  lastName: 'Williames',
  fullName: 'Victor Williames',
  phone: '(91) 98344-0880',
  document: '',
};

vi.mock('@/components/auth-provider', () => ({
  useAuth: () => ({
    user: mockUserState,
    isAuthenticated: true,
    ready: true,
    checkEmail: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    updateProfile: mockUpdateProfile,
    changePassword: mockChangePassword,
    logout: vi.fn(),
  }),
}));

describe('ContatoSegurancaPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders read-only email and editable phone with current values', () => {
    render(<ContatoSegurancaPage />);

    const emailInput = screen.getByLabelText(/e-mail de acesso/i) as HTMLInputElement;
    const phoneInput = screen.getByLabelText(/whatsapp principal/i) as HTMLInputElement;

    expect(emailInput.value).toBe('victor@loja.com');
    expect(emailInput.readOnly).toBe(true);
    expect(emailInput.disabled).toBe(true);
    expect(phoneInput.value).toBe('(91) 98344-0880');
  });

  it('submits updated phone successfully without altering email', async () => {
    render(<ContatoSegurancaPage />);

    const phoneInput = screen.getByLabelText(/whatsapp principal/i) as HTMLInputElement;
    fireEvent.change(phoneInput, { target: { value: '91999998888' } });

    const submitContactBtn = screen.getByRole('button', { name: /salvar contato/i });
    fireEvent.click(submitContactBtn);

    await waitFor(() => {
      expect(mockUpdateProfile).toHaveBeenCalledWith({
        phone: '(91) 99999-8888',
      });
    });

    await waitFor(() => {
      expect(screen.getByText(/Telefone atualizado com sucesso!/i)).toBeTruthy();
    });
  });
});
