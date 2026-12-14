/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from 'vitest';
import { isSafeFormUrl, sanitizeRichHtml, sanitizeRichLinkUrl } from './html-sanitizer';

describe('html-sanitizer', () => {
  it('bloqueia scripts, eventos inline, iframes, svgs e protocolos perigosos', () => {
    const dirty = [
      '<p>Texto comercial</p>',
      '<script>alert(1)</script>',
      '<img src="x" onerror="alert(1)" />',
      '<p onclick="alert(1)">Clique</p>',
      '<a href="javascript:alert(1)">Link malicioso</a>',
      '<a href="data:text/html,<script>alert(1)</script>">Data</a>',
      '<a href="vbscript:msgbox(1)">VBS</a>',
      '<a href="file:///etc/passwd">File</a>',
      '<iframe src="https://evil.example"></iframe>',
      '<svg onload="alert(1)"></svg>',
      '<style>body{display:none}</style>',
      '<form action="/x"><input name="a" /></form>',
    ].join('');

    const clean = sanitizeRichHtml(dirty);

    expect(clean).toContain('<p>Texto comercial</p>');
    expect(clean).toContain('<p>Clique</p>');
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('<img');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('javascript:');
    expect(clean).not.toContain('data:');
    expect(clean).not.toContain('vbscript:');
    expect(clean).not.toContain('file:');
    expect(clean).not.toContain('<iframe');
    expect(clean).not.toContain('<svg');
    expect(clean).not.toContain('<style');
    expect(clean).not.toContain('<form');
    expect(clean).not.toContain('<input');
  });

  it('preserva formatacao comercial legitima e forca rel noopener noreferrer em target _blank', () => {
    const html =
      '<h2>Especificacoes</h2><p><strong>Caixa</strong> com <em>50 unidades</em>.</p><ul><li>Item 1</li></ul><a href="https://comercialdonorte.com.br" target="_blank">Site oficial</a>';
    const clean = sanitizeRichHtml(html);

    expect(clean).toContain('<h2>Especificacoes</h2>');
    expect(clean).toContain('<strong>Caixa</strong>');
    expect(clean).toContain('<em>50 unidades</em>');
    expect(clean).toContain('<ul><li>Item 1</li></ul>');
    expect(clean).toContain('href="https://comercialdonorte.com.br"');
    expect(clean).toContain('rel="noopener noreferrer"');
  });

  it('valida links seguros e bloqueia caminhos relativos inseguros ou protocolos invalidos', () => {
    expect(sanitizeRichLinkUrl('https://comercialdonorte.com.br')).toBe('https://comercialdonorte.com.br');
    expect(sanitizeRichLinkUrl('http://comercialdonorte.com.br')).toBe('http://comercialdonorte.com.br');
    expect(sanitizeRichLinkUrl('mailto:vendas@comercialdonorte.com.br')).toBe('mailto:vendas@comercialdonorte.com.br');
    expect(sanitizeRichLinkUrl('tel:+559140420513')).toBe('tel:+559140420513');
    expect(sanitizeRichLinkUrl('/categoria/copos')).toBe('/categoria/copos');

    expect(sanitizeRichLinkUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeRichLinkUrl('data:text/html,xss')).toBeNull();
    expect(sanitizeRichLinkUrl('vbscript:msgbox(1)')).toBeNull();
    expect(sanitizeRichLinkUrl('file:///etc/passwd')).toBeNull();
    expect(sanitizeRichLinkUrl('//evil.example/phish')).toBeNull();
    expect(sanitizeRichLinkUrl('/../secret')).toBeNull();

    expect(isSafeFormUrl('')).toBe(true);
    expect(isSafeFormUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeFormUrl('https://wa.me/5591983440880')).toBe(true);
  });
});
