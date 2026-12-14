/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductForm } from './product-form';

const mockBrands = [{ id: 'brand-1', name: 'Strawplast', slug: 'strawplast' }];
const mockCategories = [{ id: 'cat-1', name: 'Descartáveis', slug: 'descartaveis' }];

describe('ProductForm - Segurança XSS do editor rico', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    document.execCommand = vi.fn().mockReturnValue(true);
  });

  afterEach(() => {
    cleanup();
  });

  it('sanitiza HTML perigoso ao carregar a descricao e preserva formatacao legitima ao salvar', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const dirtyDescription =
      '<h2>Copo 300ml</h2><p><strong>Resistente</strong> e <em>reciclavel</em></p><ul><li>Caixa c/ 50</li></ul><script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">Link ruim</a><a href="https://comercialdonorte.com.br">Link bom</a>';

    render(
      <ProductForm
        brands={mockBrands}
        categories={mockCategories}
        initialValue={{
          name: 'Copo Descartável 300ml',
          description: dirtyDescription,
          variants: [{ sku: 'COP-300', priceCents: null }],
        }}
        onSave={onSave}
      />
    );

    const editor = screen.getByRole('textbox', { name: 'Descrição formatada do produto' });
    expect(editor.innerHTML).toContain('<h2>Copo 300ml</h2>');
    expect(editor.innerHTML).toContain('<strong>Resistente</strong>');
    expect(editor.innerHTML).toContain('<ul><li>Caixa c/ 50</li></ul>');
    expect(editor.innerHTML).toContain('href="https://comercialdonorte.com.br"');
    expect(editor.innerHTML).not.toContain('<script');
    expect(editor.innerHTML).not.toContain('<img');
    expect(editor.innerHTML).not.toContain('onerror');
    expect(editor.innerHTML).not.toContain('javascript:');

    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const saved = onSave.mock.calls[0][0];
    expect(saved.description).not.toContain('<script');
    expect(saved.description).not.toContain('javascript:');
    expect(saved.description).toContain('<strong>Resistente</strong>');
  });

  it('rejeita protocolo javascript: no botao Link e aceita URL https segura', () => {
    render(
      <ProductForm
        brands={mockBrands}
        categories={mockCategories}
        initialValue={{
          name: 'Copo 200ml',
          description: '<p>Descricao</p>',
          variants: [{ sku: 'COP-200', priceCents: null }],
        }}
        onSave={vi.fn().mockResolvedValue(undefined)}
      />
    );

    const linkBtn = screen.getByRole('button', { name: 'Link' });

    vi.spyOn(window, 'prompt').mockReturnValueOnce('javascript:alert(1)');
    fireEvent.click(linkBtn);

    expect(screen.getByRole('alert').textContent).toContain('URL inválida ou bloqueada');
    expect(document.execCommand).not.toHaveBeenCalledWith('createLink', false, 'javascript:alert(1)');

    vi.spyOn(window, 'prompt').mockReturnValueOnce('https://comercialdonorte.com.br');
    fireEvent.click(linkBtn);

    expect(screen.queryByRole('alert')).toBeNull();
    expect(document.execCommand).toHaveBeenCalledWith('createLink', false, 'https://comercialdonorte.com.br');
  });
});
