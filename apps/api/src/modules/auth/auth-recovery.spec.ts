import argon2 from 'argon2';
import { BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service';

describe('AuthService capabilities and password recovery', () => {
  const originalDeletionFlag = process.env.ENABLE_ACCOUNT_SELF_ANONYMIZATION;

  afterEach(() => {
    if (originalDeletionFlag === undefined) {
      delete process.env.ENABLE_ACCOUNT_SELF_ANONYMIZATION;
    } else {
      process.env.ENABLE_ACCOUNT_SELF_ANONYMIZATION = originalDeletionFlag;
    }
  });

  it('reports capabilities honestly when SMTP is disabled and deletion flag is off', async () => {
    delete process.env.ENABLE_ACCOUNT_SELF_ANONYMIZATION;
    const settingsService = { getRuntimeSmtpConfig: vi.fn().mockResolvedValue(null) };
    const service = new AuthService({} as never, undefined, settingsService as never, undefined);

    await expect(service.getCapabilities()).resolves.toEqual({
      smtpConfigured: false,
      passwordResetEnabled: false,
      accountSelfDeletionEnabled: false,
    });
  });

  it('returns 503 PASSWORD_RESET_UNAVAILABLE when SMTP is not configured without simulating send', async () => {
    const settingsService = { getRuntimeSmtpConfig: vi.fn().mockResolvedValue(null) };
    const emailSender = { send: vi.fn() };
    const service = new AuthService({} as never, undefined, settingsService as never, emailSender as never);

    await expect(service.forgotPassword('cliente@exemplo.com')).rejects.toThrow(ServiceUnavailableException);
    await expect(service.forgotPassword('cliente@exemplo.com')).rejects.toThrow('PASSWORD_RESET_UNAVAILABLE');
    expect(emailSender.send).not.toHaveBeenCalled();
  });

  it('sends signed HMAC reset token when SMTP is configured and resets password once with Argon2id', async () => {
    const oldHash = await argon2.hash('OldPassword123!', { type: argon2.argon2id });
    let currentHash = oldHash;
    const prisma = {
      user: {
        findUnique: vi.fn().mockImplementation(() =>
          Promise.resolve({
            id: 'user-1',
            email: 'cliente@exemplo.com',
            status: UserStatus.ACTIVE,
            passwordHash: currentHash,
          }),
        ),
        update: vi.fn().mockImplementation(({ data }: { data: { passwordHash: string } }) => {
          currentHash = data.passwordHash;
          return Promise.resolve({ id: 'user-1' });
        }),
      },
      session: {
        updateMany: vi.fn().mockResolvedValue({ count: 2 }),
      },
      $transaction: vi.fn().mockImplementation((ops: Promise<unknown>[]) => Promise.all(ops)),
    };
    const settingsService = {
      getRuntimeSmtpConfig: vi.fn().mockResolvedValue({
        host: 'smtp.exemplo.com',
        port: 587,
        username: 'user',
        password: 'secret',
        security: 'STARTTLS',
        fromEmail: 'no-reply@comercialdonorte.com.br',
        fromName: 'Comercial do Norte',
        replyTo: null,
        enabled: true,
      }),
    };
    let sentHtml = '';
    const emailSender = {
      send: vi.fn().mockImplementation((msg: { html: string }) => {
        sentHtml = msg.html;
        return Promise.resolve();
      }),
    };

    const service = new AuthService(prisma as never, undefined, settingsService as never, emailSender as never);

    await expect(service.getCapabilities()).resolves.toEqual({
      smtpConfigured: true,
      passwordResetEnabled: true,
      accountSelfDeletionEnabled: false,
    });

    await expect(service.forgotPassword('cliente@exemplo.com')).resolves.toEqual({ ok: true });
    expect(emailSender.send).toHaveBeenCalledOnce();

    const tokenMatch = sentHtml.match(/token=([^"&]+)/);
    expect(tokenMatch?.[1]).toBeTruthy();
    const token = decodeURIComponent(tokenMatch![1]);

    // Tampered token must fail
    await expect(service.resetPassword(`${token}tampered`, 'NewPassword123!')).rejects.toThrow(BadRequestException);

    // Valid token resets password and revokes sessions
    await expect(service.resetPassword(token, 'NewPassword123!')).resolves.toEqual({ ok: true });
    expect(await argon2.verify(currentHash, 'NewPassword123!')).toBe(true);
    expect(prisma.session.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });

    // Reusing the same token after password change must fail
    await expect(service.resetPassword(token, 'AnotherPassword123!')).rejects.toThrow(BadRequestException);
  });
});
