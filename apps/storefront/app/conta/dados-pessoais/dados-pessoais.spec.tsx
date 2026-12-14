/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DadosPessoaisPage from './page';

const mockUpdateProfile = vi.fn().mockResolvedValue({ ok: true });
const mockLogout = vi.fn().mockResolvedValue(undefined);
let mockUserState = {
  id: 'usr-1',
  email: 'victor@loja.com',
  firstName: 'Victor',
  lastName: 'Williames',
  fullName: 'Victor Williames',
  phone: '(91) 98344-0880',
  document: '',
};

vi.mock('@/components/auth-provider', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/components/auth-provider')>();
  return {
    ...actual,
    useAuth: () => ({
      user: mockUserState,
      isAuthenticated: true,
      ready: true,
      checkEmail: vi.fn(),
      login: vi.fn(),
      register: vi.fn(),
      updateProfile: mockUpdateProfile,
      changePassword: vi.fn(),
      logout: mockLogout,
    }),
  };
});

describe('DadosPessoaisPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ accountSelfDeletionEnabled: false }), { status: 200 }),
      ),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('renders initial user values, read-only email, and LGPD self-deletion notice', async () => {
    render(<DadosPessoaisPage />);

    const firstNameInput = screen.getByLabelText(/primeiro nome/i) as HTMLInputElement;
    const lastNameInput = screen.getByLabelText(/sobrenome/i) as HTMLInputElement;
    const emailInput = screen.getByLabelText(/e-mail de acesso/i) as HTMLInputElement;

    expect(firstNameInput.value).toBe('Victor');
    expect(lastNameInput.value).toBe('Williames');
    expect(emailInput.readOnly).toBe(true);
    expect(emailInput.disabled).toBe(true);
    expect(screen.queryByLabelText(/data de nascimento/i)).toBeNull();

    await waitFor(() => {
      expect(screen.getByText(/Autoexclusão indisponível no momento/i)).toBeTruthy();
    });
  });

  it('rejects invalid CPF/CNPJ before calling updateProfile', async () => {
    render(<DadosPessoaisPage />);

    const docInput = screen.getByLabelText(/cpf ou cnpj/i);
    fireEvent.change(docInput, { target: { value: '11111111111' } });
    fireEvent.submit(docInput.closest('form')!);

    await waitFor(() => {
      expect(screen.getByText(/CPF ou CNPJ inválido/i)).toBeTruthy();
    });
    expect(mockUpdateProfile).not.toHaveBeenCalled();
  });

  it('updates the name when the user edits and clicks save', async () => {
    render(<DadosPessoaisPage />);

    const firstNameInput = screen.getByLabelText(/primeiro nome/i) as HTMLInputElement;
    fireEvent.change(firstNameInput, { target: { value: 'Carlos' } });

    const submitBtn = screen.getByRole('button', { name: /salvar alterações/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockUpdateProfile).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'Carlos',
          lastName: 'Williames',
          fullName: 'Carlos Williames',
        }),
      );
    });

    await waitFor(() => {
      expect(
        screen.getByText(/dados pessoais atualizados com sucesso/i),
      ).toBeTruthy();
    });
  });
});
