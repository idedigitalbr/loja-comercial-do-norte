import DOMPurify from 'dompurify';

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/;
const DANGEROUS_CHARS_RE = /[<>"'`\\]/;
const PATH_TRAVERSAL_RE = /(?:^|\/)\.\.(?:\/|$)/;
const ALLOWED_PROTOCOLS = new Set(['https:', 'http:', 'mailto:', 'tel:']);

const ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'h2',
  'h3',
  'h4',
  'ul',
  'ol',
  'li',
  'blockquote',
  'a',
  'span',
  'div',
];

const FORBID_TAGS = [
  'script',
  'iframe',
  'object',
  'embed',
  'svg',
  'style',
  'form',
  'input',
  'textarea',
  'select',
  'button',
  'img',
  'video',
  'audio',
  'source',
  'link',
  'meta',
];

function isSafeRelativePath(value: string): boolean {
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return false;
  }
  if (CONTROL_CHARS_RE.test(value) || DANGEROUS_CHARS_RE.test(value)) {
    return false;
  }
  const pathOnly = value.split(/[?#]/, 1)[0] ?? '';
  try {
    const decoded = decodeURIComponent(pathOnly);
    if (PATH_TRAVERSAL_RE.test(decoded) || decoded.includes('\\')) {
      return false;
    }
  } catch {
    // Segue validando o caminho bruto se o encoding for inválido.
  }
  return !PATH_TRAVERSAL_RE.test(pathOnly);
}

/**
 * Valida e normaliza URLs de links comerciais, bloqueando javascript:, data:, vbscript: e file:.
 */
export function sanitizeRichLinkUrl(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (CONTROL_CHARS_RE.test(trimmed) || DANGEROUS_CHARS_RE.test(trimmed)) {
    return null;
  }
  if (isSafeRelativePath(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (!ALLOWED_PROTOCOLS.has(protocol)) {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

/**
 * Valida URLs usadas em formulários administrativos (capas, vídeos, banners e CTAs).
 */
export function isSafeFormUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  return sanitizeRichLinkUrl(trimmed) !== null;
}

let sanitizerInstance: ReturnType<typeof DOMPurify> | null = null;

function getPurifier() {
  if (!sanitizerInstance && typeof window !== 'undefined') {
    const instance = DOMPurify(window);
    instance.addHook('afterSanitizeAttributes', (node) => {
      if (!node || typeof node.tagName !== 'string') return;
      const tagName = node.tagName.toUpperCase();
      if (tagName !== 'A') {
        node.removeAttribute('href');
        node.removeAttribute('target');
        node.removeAttribute('rel');
        return;
      }

      const rawHref = node.getAttribute('href');
      const safeHref = rawHref ? sanitizeRichLinkUrl(rawHref) : null;
      if (safeHref) {
        node.setAttribute('href', safeHref);
      } else {
        node.removeAttribute('href');
      }

      const target = node.getAttribute('target');
      if (target === '_blank') {
        node.setAttribute('rel', 'noopener noreferrer');
      } else {
        node.removeAttribute('target');
      }
    });
    sanitizerInstance = instance;
  }
  return sanitizerInstance ?? DOMPurify;
}

/**
 * Sanitiza HTML rico de descrições de produtos com allowlist comercial estrita.
 */
export function sanitizeRichHtml(html: string): string {
  if (typeof html !== 'string' || !html.trim()) {
    return '';
  }
  const purifier = getPurifier();
  return purifier.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    FORBID_TAGS,
    ALLOW_DATA_ATTR: false,
    ALLOW_UNKNOWN_PROTOCOLS: false,
  });
}
