import { describe, expect, it } from 'vitest';
import {
  isSafeUrl,
  isValidBrPhone,
  normalizeOptionalEmail,
  sanitizePlainText,
  sanitizeRichHtml,
} from './input-sanitization';

describe('input-sanitization', () => {
  describe('sanitizePlainText', () => {
    it('remove caracteres de controle e preserva caracteres comerciais legítimos', () => {
      const raw = '  Copo & Tampa 50% OFF "Promo" \'2026\' / Caixa c/ 100\u0000\u0007  ';
      expect(sanitizePlainText(raw)).toBe('Copo & Tampa 50% OFF "Promo" \'2026\' / Caixa c/ 100');
    });

    it('preserva quebras de linha apenas quando multiline=true', () => {
      const raw = 'Linha 1\r\nLinha 2\u0008';
      expect(sanitizePlainText(raw, { multiline: true })).toBe('Linha 1\nLinha 2');
      expect(sanitizePlainText(raw, { multiline: false })).toBe('Linha 1 Linha 2');
    });
  });

  describe('sanitizeRichHtml', () => {
    it('remove scripts, eventos inline, iframes, svgs e URLs javascript:/data:', () => {
      const dirty = [
        '<p>Texto legítimo</p>',
        '<script>alert(1)</script>',
        '<img src=x onerror="alert(1)">',
        '<svg onload="alert(1)"><circle /></svg>',
        '<iframe src="https://evil.example"></iframe>',
        '<p onclick="steal()">Clique</p>',
        '<a href="javascript:alert(1)">Link malicioso</a>',
        '<a href="data:text/html,<script>alert(1)</script>">Data</a>',
        '<a href="vbscript:msgbox(1)">VBS</a>',
        '<a href="file:///etc/passwd">File</a>',
      ].join('');

      const clean = sanitizeRichHtml(dirty);
      expect(clean).not.toContain('<script');
      expect(clean).not.toContain('onerror');
      expect(clean).not.toContain('onload');
      expect(clean).not.toContain('<svg');
      expect(clean).not.toContain('<iframe');
      expect(clean).not.toContain('onclick');
      expect(clean).not.toContain('javascript:');
      expect(clean).not.toContain('data:');
      expect(clean).not.toContain('vbscript:');
      expect(clean).not.toContain('file:');
      expect(clean).toContain('<p>Texto legítimo</p>');
      expect(clean).toContain('<p>Clique</p>');
    });

    it('preserva integralmente a formatação comercial legítima e força rel seguro', () => {
      const html =
        '<h2>Especificações</h2><p><strong>Copo 200ml</strong> <em>transparente</em> <u>resistente</u></p><ul><li>Caixa com 2500 un.</li></ul><a href="https://comercialdonorte.com.br/loja" target="_blank">Ver catálogo</a>';
      const clean = sanitizeRichHtml(html);
      expect(clean).toContain('<h2>Especificações</h2>');
      expect(clean).toContain('<strong>Copo 200ml</strong>');
      expect(clean).toContain('<em>transparente</em>');
      expect(clean).toContain('<u>resistente</u>');
      expect(clean).toContain('<ul><li>Caixa com 2500 un.</li></ul>');
      expect(clean).toContain('href="https://comercialdonorte.com.br/loja"');
      expect(clean).toContain('rel="noopener noreferrer"');
    });
  });

  describe('isSafeUrl', () => {
    it('aceita caminhos relativos seguros e protocolos permitidos', () => {
      expect(isSafeUrl('/storage/uploads/abc/960.webp')).toBe(true);
      expect(isSafeUrl('https://comercialdonorte.com.br/post')).toBe(true);
      expect(isSafeUrl('http://localhost:3000/test')).toBe(true);
      expect(isSafeUrl('mailto:contato@comercialdonorte.com.br', { allowMailtoTel: true })).toBe(true);
      expect(isSafeUrl('tel:+5591988887777', { allowMailtoTel: true })).toBe(true);
    });

    it('rejeita javascript:, data:, vbscript:, file:, protocol-relative e path traversal', () => {
      expect(isSafeUrl('javascript:alert(1)')).toBe(false);
      expect(isSafeUrl('JAVASCRIPT:alert(1)')).toBe(false);
      expect(isSafeUrl('data:text/html,<script>1</script>')).toBe(false);
      expect(isSafeUrl('vbscript:msgbox(1)')).toBe(false);
      expect(isSafeUrl('file:///etc/passwd')).toBe(false);
      expect(isSafeUrl('//evil.example/phish')).toBe(false);
      expect(isSafeUrl('/storage/../../etc/passwd')).toBe(false);
      expect(isSafeUrl('https://example.com/<script>')).toBe(false);
    });
  });

  describe('normalizeOptionalEmail & isValidBrPhone', () => {
    it('normaliza e-mail opcional vazio para undefined', () => {
      expect(normalizeOptionalEmail('')).toBeUndefined();
      expect(normalizeOptionalEmail('   ')).toBeUndefined();
      expect(normalizeOptionalEmail(' Cliente@Exemplo.COM ')).toBe('cliente@exemplo.com');
    });

    it('valida telefone brasileiro com 10 a 13 dígitos', () => {
      expect(isValidBrPhone('(91) 98888-7777')).toBe(true);
      expect(isValidBrPhone('91988887777')).toBe(true);
      expect(isValidBrPhone('+55 91 98888-7777')).toBe(true);
      expect(isValidBrPhone('****7777')).toBe(false);
      expect(isValidBrPhone('123')).toBe(false);
    });
  });
});
