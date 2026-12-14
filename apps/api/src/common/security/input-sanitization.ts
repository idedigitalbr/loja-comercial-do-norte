import { Transform } from 'class-transformer';
import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';
import sanitizeHtml from 'sanitize-html';

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const ALL_CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/;
const DANGEROUS_URL_CHARS_RE = /[<>"'`\\]/;
const BLOCKED_SCHEMES = ['javascript:', 'data:', 'vbscript:', 'file:'];

export type SafeUrlOptions = {
  allowRelative?: boolean;
  allowHttp?: boolean;
  allowMailtoTel?: boolean;
};

export function sanitizePlainText(
  value: string,
  options: { multiline?: boolean } = {},
): string {
  const withoutDangerous = value.replace(CONTROL_CHARS_RE, '');
  if (options.multiline) {
    return withoutDangerous.replace(/\r\n?/g, '\n').trim();
  }
  return withoutDangerous.replace(/[\r\n]+/g, ' ').trim();
}

export function normalizeOptionalPlainText(
  value: unknown,
  options: { multiline?: boolean; emptyToUndefined?: boolean } = {},
): unknown {
  if (value === undefined || value === null) return value;
  if (typeof value !== 'string') return value;
  const cleaned = sanitizePlainText(value, { multiline: options.multiline });
  if (!cleaned && options.emptyToUndefined) return undefined;
  return cleaned;
}

export function normalizeOptionalEmail(value: unknown): unknown {
  if (value === undefined || value === null) return value;
  if (typeof value !== 'string') return value;
  const cleaned = sanitizePlainText(value).toLowerCase();
  return cleaned === '' ? undefined : cleaned;
}

export function normalizePhoneDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function isValidBrPhone(value: string): boolean {
  if (typeof value !== 'string') return false;
  const cleaned = sanitizePlainText(value);
  if (!cleaned || cleaned.length > 40) return false;
  if (!/^[+\d()\s.-]+$/.test(cleaned)) return false;
  const digits = normalizePhoneDigits(cleaned);
  return digits.length >= 10 && digits.length <= 13;
}

export function isSafeUrl(raw: unknown, options: SafeUrlOptions = {}): boolean {
  if (typeof raw !== 'string') return false;
  const value = raw.trim();
  if (!value) return false;
  if (ALL_CONTROL_CHARS_RE.test(value) || /\s/.test(value) || DANGEROUS_URL_CHARS_RE.test(value)) {
    return false;
  }

  const lower = value.toLowerCase();
  if (BLOCKED_SCHEMES.some((scheme) => lower.startsWith(scheme))) {
    return false;
  }

  const allowRelative = options.allowRelative ?? true;
  if (value.startsWith('/')) {
    if (!allowRelative || value.startsWith('//')) return false;
    const segments = value.split('?')[0].split('#')[0].split('/');
    if (segments.some((segment) => segment === '..')) return false;
    return true;
  }

  if (options.allowMailtoTel) {
    if (lower.startsWith('mailto:') && value.length > 7) return true;
    if (lower.startsWith('tel:') && value.length > 4) return true;
  }

  try {
    const parsed = new URL(value);
    const allowedProtocols = ['https:'];
    if (options.allowHttp ?? true) allowedProtocols.push('http:');
    return allowedProtocols.includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function sanitizeRichHtml(raw: string): string {
  const withoutControl = raw.replace(CONTROL_CHARS_RE, '');
  return sanitizeHtml(withoutControl, {
    allowedTags: [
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
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
    },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    allowProtocolRelative: false,
    disallowedTagsMode: 'discard',
    transformTags: {
      a: (_tagName, attribs) => {
        const href = attribs.href?.trim();
        const safeHref = href && isSafeUrl(href, { allowRelative: true, allowHttp: true, allowMailtoTel: true })
          ? href
          : undefined;
        const nextAttribs: Record<string, string> = {};
        if (safeHref) nextAttribs.href = safeHref;
        if (attribs.target === '_blank') {
          nextAttribs.target = '_blank';
          nextAttribs.rel = 'noopener noreferrer';
        } else if (safeHref && /^https?:/i.test(safeHref)) {
          nextAttribs.rel = 'noopener noreferrer';
        }
        return { tagName: 'a', attribs: nextAttribs };
      },
    },
  }).trim();
}

export function sanitizeEmailTemplateHtml(raw: string): string {
  const withoutControl = raw.replace(CONTROL_CHARS_RE, '');
  return sanitizeHtml(withoutControl, {
    allowedTags: [
      'a', 'b', 'blockquote', 'br', 'caption', 'code', 'div', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'hr', 'i', 'img', 'li', 'ol', 'p', 'span', 'strong', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'u', 'ul',
    ],
    allowedAttributes: {
      '*': ['style'],
      a: ['href', 'title'],
      img: ['src', 'alt', 'width', 'height'],
      table: ['width', 'cellpadding', 'cellspacing', 'border', 'role'],
      td: ['colspan', 'rowspan', 'align', 'valign'],
      th: ['colspan', 'rowspan', 'align', 'valign'],
    },
    allowedStyles: {
      '*': {
        color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i],
        'background-color': [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i],
        'font-size': [/^\d{1,3}(px|pt|em|rem|%)$/i],
        'font-family': [/^[a-z\s,'"-]{1,80}$/i],
        'font-weight': [/^(normal|bold|[1-9]00)$/i],
        'line-height': [/^\d{1,3}(px|pt|em|rem|%)$/i, /^\d(\.\d{1,2})?$/],
        'text-align': [/^(left|right|center|justify)$/i],
        'text-decoration': [/^(none|underline|line-through)$/i],
        padding: [/^\d{1,3}(px|pt|em|rem|%)$/i],
        'padding-left': [/^\d{1,3}(px|pt|em|rem|%)$/i],
        'padding-right': [/^\d{1,3}(px|pt|em|rem|%)$/i],
        'padding-top': [/^\d{1,3}(px|pt|em|rem|%)$/i],
        'padding-bottom': [/^\d{1,3}(px|pt|em|rem|%)$/i],
        border: [/^\d{1,2}px\s+(solid|dashed|dotted)\s+(#[0-9a-f]{3,8}|[a-z]+)$/i],
        'border-radius': [/^\d{1,3}px$/i],
        width: [/^\d{1,3}(px|%)$/i],
        'max-width': [/^\d{1,3}(px|%)$/i],
      },
    },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    allowProtocolRelative: false,
    disallowedTagsMode: 'discard',
  }).trim();
}

export function SanitizeText(options: { multiline?: boolean; emptyToUndefined?: boolean } = {}) {
  return Transform(({ value }) => normalizeOptionalPlainText(value, options));
}

export function NormalizeOptionalEmail() {
  return Transform(({ value }) => normalizeOptionalEmail(value));
}

export function SanitizeHtml() {
  return Transform(({ value }) => (typeof value === 'string' ? sanitizeRichHtml(value) : value));
}

export function IsSafeUrl(options: SafeUrlOptions = {}, validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isSafeUrl',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          if (value === undefined || value === null || value === '') return true;
          return isSafeUrl(value, options);
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} deve usar um caminho relativo seguro ou protocolo permitido (https/http).`;
        },
      },
    });
  };
}

export function IsValidPhone(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isValidPhone',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          if (value === undefined || value === null || value === '') return true;
          return typeof value === 'string' && isValidBrPhone(value);
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} deve conter um telefone válido com DDD (10 a 13 dígitos).`;
        },
      },
    });
  };
}

export function IsStringOrStringArray(
  options: { maxItems?: number; maxLength?: number } = {},
  validationOptions?: ValidationOptions,
) {
  const maxItems = options.maxItems ?? 30;
  const maxLength = options.maxLength ?? 120;
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isStringOrStringArray',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          if (value === undefined || value === null) return true;
          if (typeof value === 'string') return value.length <= maxLength * maxItems;
          if (Array.isArray(value)) {
            return value.length <= maxItems && value.every((item) => typeof item === 'string' && item.length <= maxLength);
          }
          return false;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} contém filtro inválido ou excede o tamanho permitido.`;
        },
      },
    });
  };
}
