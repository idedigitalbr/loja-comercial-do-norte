import { plainToInstance } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import {
  IsValidCpfCnpj,
  isSafeUrl,
  isValidBrPhone,
  isValidCpfCnpj,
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
    it('aceita caminhos relativos seguros e protocolos públicos permitidos', () => {
      expect(isSafeUrl('/storage/uploads/abc/960.webp')).toBe(true);
      expect(isSafeUrl('/assets/logo.png')).toBe(true);
      expect(isSafeUrl('https://comercialdonorte.com.br/post')).toBe(true);
      expect(isSafeUrl('https://172.32.0.1/public-ok')).toBe(true);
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

    it('bloqueia SSRF para loopback, RFC1918, metadata, sufixos internos e IPv6 privado', () => {
      expect(isSafeUrl('http://localhost:3000/test')).toBe(false);
      expect(isSafeUrl('https://sub.localhost/admin')).toBe(false);
      expect(isSafeUrl('http://127.0.0.1:8080/health')).toBe(false);
      expect(isSafeUrl('http://127.0.1.1/')).toBe(false);
      expect(isSafeUrl('http://2130706433/')).toBe(false);
      expect(isSafeUrl('http://0.0.0.0/')).toBe(false);
      expect(isSafeUrl('http://169.254.169.254/latest/meta-data/')).toBe(false);
      expect(isSafeUrl('http://10.0.0.5/internal')).toBe(false);
      expect(isSafeUrl('http://172.16.0.1/')).toBe(false);
      expect(isSafeUrl('http://172.31.255.254/')).toBe(false);
      expect(isSafeUrl('http://192.168.1.10/')).toBe(false);
      expect(isSafeUrl('http://100.64.0.1/')).toBe(false);
      expect(isSafeUrl('https://api.internal/v1')).toBe(false);
      expect(isSafeUrl('https://printer.local/')).toBe(false);
      expect(isSafeUrl('http://[::1]:3000/')).toBe(false);
      expect(isSafeUrl('http://[::]/')).toBe(false);
      expect(isSafeUrl('http://[fc00::1]/')).toBe(false);
      expect(isSafeUrl('http://[fd12:3456::1]/')).toBe(false);
      expect(isSafeUrl('http://[fe80::1]/')).toBe(false);
      expect(isSafeUrl('http://[::ffff:127.0.0.1]/')).toBe(false);
      expect(isSafeUrl('http://[::ffff:169.254.169.254]/')).toBe(false);
    });
  });

  describe('isValidCpfCnpj & @IsValidCpfCnpj', () => {
    class DocumentDto {
      @IsOptional()
      @IsValidCpfCnpj()
      document?: string;
    }

    it('aceita CPF e CNPJ válidos com ou sem formatação', () => {
      expect(isValidCpfCnpj('52998224725')).toBe(true);
      expect(isValidCpfCnpj('529.982.247-25')).toBe(true);
      expect(isValidCpfCnpj('11222333000181')).toBe(true);
      expect(isValidCpfCnpj('11.222.333/0001-81')).toBe(true);
    });

    it('rejeita dígitos repetidos, dígito verificador inválido, tamanho errado e caracteres inválidos', () => {
      expect(isValidCpfCnpj('00000000000')).toBe(false);
      expect(isValidCpfCnpj('111.111.111-11')).toBe(false);
      expect(isValidCpfCnpj('11111111111111')).toBe(false);
      expect(isValidCpfCnpj('52998224726')).toBe(false);
      expect(isValidCpfCnpj('11222333000182')).toBe(false);
      expect(isValidCpfCnpj('1234567890')).toBe(false);
      expect(isValidCpfCnpj('52998224725abc')).toBe(false);
      expect(isValidCpfCnpj('')).toBe(false);
    });

    it('aplica @IsValidCpfCnpj corretamente em DTOs com class-validator', async () => {
      expect(await validate(plainToInstance(DocumentDto, {}))).toHaveLength(0);
      expect(await validate(plainToInstance(DocumentDto, { document: '529.982.247-25' }))).toHaveLength(0);
      expect(await validate(plainToInstance(DocumentDto, { document: '11.222.333/0001-81' }))).toHaveLength(0);
      expect((await validate(plainToInstance(DocumentDto, { document: '123.456.789-00' }))).length).toBeGreaterThan(0);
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
