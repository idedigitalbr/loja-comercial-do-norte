/**
 * Normaliza o IP já resolvido pelo Express. O valor de `request.ip` só é
 * confiável quando `trust proxy` está configurado para os proxies reais
 * (Caddy e, opcionalmente, Cloudflare). Cabeçalhos como X-Forwarded-For nunca
 * devem ser lidos diretamente aqui.
 */
export function normalizeClientIp(value: string | undefined | null): string {
  if (!value) return 'unknown';
  let ip = value.trim();
  if (!ip) return 'unknown';
  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  const zoneIndex = ip.indexOf('%');
  if (zoneIndex > 0) ip = ip.slice(0, zoneIndex);
  if (ip === '::1') return '127.0.0.1';
  if (ip.length > 45) return 'unknown';
  return ip;
}

export function resolveClientIp(request: {
  ip?: string;
  socket?: { remoteAddress?: string };
}): string {
  return normalizeClientIp(request.ip ?? request.socket?.remoteAddress);
}
