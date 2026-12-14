import { ServiceUnavailableException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AnonymizeAccountDto, UpdateConsentDto, UpdateProfileDto, isValidCpfCnpj } from './account.dto';
import { AccountService } from './account.service';

describe('AccountDto & AccountService', () => {
  const originalFlag = process.env.ENABLE_ACCOUNT_SELF_ANONYMIZATION;

  afterEach(() => {
    if (originalFlag === undefined) {
      delete process.env.ENABLE_ACCOUNT_SELF_ANONYMIZATION;
    } else {
      process.env.ENABLE_ACCOUNT_SELF_ANONYMIZATION = originalFlag;
    }
  });

  it('validates CPF and CNPJ algorithmically in UpdateProfileDto', async () => {
    expect(isValidCpfCnpj('52998224725')).toBe(true);
    expect(isValidCpfCnpj('11.222.333/0001-81')).toBe(true);
    expect(isValidCpfCnpj('11111111111')).toBe(false);
    expect(isValidCpfCnpj('12345678900')).toBe(false);

    const validDto = plainToInstance(UpdateProfileDto, {
      firstName: 'Maria',
      lastName: 'Silva',
      phone: '(96) 98100-1897',
      document: '529.982.247-25',
    });
    expect(await validate(validDto)).toHaveLength(0);

    const invalidDto = plainToInstance(UpdateProfileDto, {
      firstName: 'Maria',
      lastName: 'Silva',
      document: '123.456.789-00',
    });
    const errors = await validate(invalidDto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]?.property).toBe('document');
  });

  it('persists profile document and LGPD consent in CustomerProfile', async () => {
    const prisma = {
      user: {
        update: vi.fn().mockResolvedValue({
          publicId: 'usr-1',
          email: 'maria@exemplo.com',
          profile: { firstName: 'Maria', lastName: 'Silva', phone: '(96) 98100-1897', document: '52998224725' },
        }),
      },
      customerProfile: {
        upsert: vi.fn().mockResolvedValue({ id: 'prof-1' }),
      },
    };
    const service = new AccountService(prisma as never, {} as never, {} as never);

    const profileResult = await service.updateProfile('user-1', {
      firstName: 'Maria',
      lastName: 'Silva',
      phone: '(96) 98100-1897',
      document: '529.982.247-25',
    });
    expect(profileResult.profile?.document).toBe('52998224725');
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          profile: {
            upsert: expect.objectContaining({
              update: expect.objectContaining({ document: '52998224725' }),
            }),
          },
        },
      }),
    );

    const consentDto = plainToInstance(UpdateConsentDto, {
      essential: true,
      analytics: true,
      marketing: false,
      version: '2.0',
      updatedAt: '2026-12-14T18:00:00.000Z',
    });
    expect(await validate(consentDto)).toHaveLength(0);

    const consentResult = await service.updateConsent('user-1', consentDto);
    expect(consentResult).toEqual({
      consent: {
        essential: true,
        analytics: true,
        marketing: false,
        version: '2.0',
        updatedAt: '2026-12-14T18:00:00.000Z',
      },
    });
    expect(prisma.customerProfile.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 'user-1' },
        update: { consentJson: consentResult.consent },
      }),
    );
  });

  it('blocks self-anonymization by default with 503 ACCOUNT_DELETION_PENDING_LEGAL_POLICY', async () => {
    delete process.env.ENABLE_ACCOUNT_SELF_ANONYMIZATION;
    const authService = { verifyUserPassword: vi.fn(), revokeAllUserSessions: vi.fn() };
    const privacyService = { anonymizeCustomer: vi.fn() };
    const service = new AccountService({} as never, authService as never, privacyService as never);

    const dto = plainToInstance(AnonymizeAccountDto, {
      currentPassword: 'Password123!',
      confirmation: 'EXCLUIR MINHA CONTA',
    });
    expect(await validate(dto)).toHaveLength(0);

    await expect(service.anonymizeAccount('user-1', dto)).rejects.toThrow(ServiceUnavailableException);
    await expect(service.anonymizeAccount('user-1', dto)).rejects.toThrow('ACCOUNT_DELETION_PENDING_LEGAL_POLICY');
    expect(authService.verifyUserPassword).not.toHaveBeenCalled();
    expect(privacyService.anonymizeCustomer).not.toHaveBeenCalled();
  });

  it('executes full anonymization and revokes all sessions when ENABLE_ACCOUNT_SELF_ANONYMIZATION=true', async () => {
    process.env.ENABLE_ACCOUNT_SELF_ANONYMIZATION = 'true';
    const authService = {
      verifyUserPassword: vi.fn().mockResolvedValue(undefined),
      revokeAllUserSessions: vi.fn().mockResolvedValue(undefined),
    };
    const privacyService = {
      anonymizeCustomer: vi.fn().mockResolvedValue({ userId: 'user-1', anonymized: true }),
    };
    const service = new AccountService({} as never, authService as never, privacyService as never);

    const result = await service.anonymizeAccount('user-1', {
      currentPassword: 'Password123!',
      confirmation: 'EXCLUIR MINHA CONTA',
    });

    expect(result).toEqual({ userId: 'user-1', anonymized: true });
    expect(authService.verifyUserPassword).toHaveBeenCalledWith('user-1', 'Password123!');
    expect(privacyService.anonymizeCustomer).toHaveBeenCalledWith('user-1');
    expect(authService.revokeAllUserSessions).toHaveBeenCalledWith('user-1');
  });
});
