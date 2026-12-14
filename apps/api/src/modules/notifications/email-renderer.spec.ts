import { describe, expect, it } from 'vitest';
import { EmailRenderer } from './email-renderer';

describe('EmailRenderer', () => {
  const renderer = new EmailRenderer();

  it('renders approved order variables in both HTML and text bodies', () => {
    const result = renderer.render(
      { subject: 'Pedido {{orderId}}', html: '<p>{{customerName}}</p>', text: 'Pedido {{orderId}}' },
      { orderId: 'JE-100', customerName: 'Ana' },
    );

    expect(result.subject).toBe('Pedido JE-100');
    expect(result.html).toContain('Ana');
    expect(result.text).toBe('Pedido JE-100');
  });

  it('escapes interpolated HTML values', () => {
    const result = renderer.render(
      { subject: 'Olá {{customerName}}', html: '<p>{{customerName}}</p>', text: '{{customerName}}' },
      { customerName: '<script>alert(1)</script>' },
    );

    expect(result.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(result.text).toContain('<script>alert(1)</script>');
  });

  it('rejects an undeclared variable instead of sending it literally', () => {
    expect(() => renderer.render({ subject: '{{secret}}', html: '', text: '' }, {})).toThrow('EMAIL_VARIABLE_NOT_ALLOWED');
  });

  it('keeps email layout markup while removing executable tags, event handlers, and unsafe URLs', () => {
    const result = renderer.render(
      {
        subject: 'Pedido',
        html: '<table><tr><td style="padding:12px;color:#123456"><a href="javascript:alert(1)" onclick="alert(2)">Abrir</a><script>alert(3)</script></td></tr></table>',
        text: 'Pedido',
      },
      {},
    );

    expect(result.html).toContain('<table>');
    expect(result.html).toContain('padding:12px');
    expect(result.html).toContain('Abrir');
    expect(result.html).not.toMatch(/<script|onclick=|javascript:/i);
  });

  it('strips active HTML introduced by an existing persisted template before sending', () => {
    const result = renderer.render(
      { subject: 'Teste', html: '<img src="https://example.com/logo.png" onerror="alert(1)"><iframe src="https://evil.example"></iframe>', text: 'Teste' },
      {},
    );

    expect(result.html).toContain('<img');
    expect(result.html).toContain('https://example.com/logo.png');
    expect(result.html).not.toMatch(/onerror=|<iframe/i);
  });
});
