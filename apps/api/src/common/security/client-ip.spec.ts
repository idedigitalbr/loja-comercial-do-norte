import { describe, expect, it } from 'vitest';
import { normalizeClientIp, resolveClientIp } from './client-ip';

describe('client-ip', () => {
  it('normaliza IPv4 mapeado em IPv6', () => {
    expect(normalizeClientIp('::ffff:203.0.113.10')).toBe('203.0.113.10');
  });

  it('normaliza loopback IPv6', () => {
    expect(normalizeClientIp('::1')).toBe('127.0.0.1');
  });

  it('remove zone id de IPv6 link-local', () => {
    expect(normalizeClientIp('fe80::1%eth0')).toBe('fe80::1');
  });

  it('rejeita valores vazios ou longos demais', () => {
    expect(normalizeClientIp(undefined)).toBe('unknown');
    expect(normalizeClientIp('   ')).toBe('unknown');
    expect(normalizeClientIp('x'.repeat(46))).toBe('unknown');
  });

  it('usa request.ip e só cai para o socket quando ausente', () => {
    expect(resolveClientIp({ ip: '198.51.100.7', socket: { remoteAddress: '10.0.0.1' } })).toBe('198.51.100.7');
    expect(resolveClientIp({ socket: { remoteAddress: '10.0.0.1' } })).toBe('10.0.0.1');
  });
});
