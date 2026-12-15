import { BadRequestException, Body, Controller, Inject, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { sanitizePlainText } from '../../common/security/input-sanitization';
import { PublicRateLimit, PublicRateLimitGuard } from '../../common/security/public-rate-limit.guard';
import { PermissionGuard, Permissions, RequirePermissions } from '../auth/guards/permission.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { ApiAdminProtected, ApiRateLimited, ApiValidationError } from '../docs/openapi.dto';
import { LocalFileStorageService } from '../files/local-file-storage.service';
import { imageFileFilter, imageUploadErrorCode, publicStoragePath } from '../files/storage-path';
import { SettingsService } from './settings.service';

type UploadedImage = { buffer: Buffer; mimetype: string; originalname: string };

@ApiTags('Admin — Mídia do Site')
@ApiAdminProtected(Permissions.SETTINGS_MANAGE)
@ApiRateLimited()
@UseGuards(SessionGuard, PermissionGuard, PublicRateLimitGuard)
@PublicRateLimit({ limit: 20, windowMs: 60_000 })
@RequirePermissions(Permissions.SETTINGS_MANAGE)
@Controller('admin/settings/media')
export class SiteMediaController {
  constructor(
    @Inject(LocalFileStorageService) private readonly storage: LocalFileStorageService,
    @Inject(SettingsService) private readonly settingsService: SettingsService,
  ) {}

  @Post('logo')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' } } } })
  @ApiOperation({ summary: 'Enviar logo do site (máx. 10 MB)' })
  @ApiCreatedResponse({ description: 'Logo salvo em WebP e atualizado nas configurações.' })
  @ApiValidationError()
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: imageFileFilter }))
  async uploadLogo(@UploadedFile() file?: UploadedImage) {
    const stored = await this.store(file, false);
    await this.settingsService.updateSite({ logoPath: stored.path });
    return this.toResponse(stored, file!);
  }

  @Post('favicon')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' } } } })
  @ApiOperation({ summary: 'Enviar favicon do site (quadrado, máx. 10 MB)' })
  @ApiCreatedResponse({ description: 'Favicon salvo e atualizado nas configurações.' })
  @ApiValidationError()
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: imageFileFilter }))
  async uploadFavicon(@UploadedFile() file?: UploadedImage) {
    const stored = await this.store(file, true);
    await this.settingsService.updateSite({ faviconPath: stored.path });
    return this.toResponse(stored, file!);
  }

  @Post('banner')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' }, mobile: { type: 'string' } } } })
  @ApiOperation({ summary: 'Enviar imagem de banner (máx. 10 MB)' })
  @ApiCreatedResponse({ description: 'Banner processado em variantes WebP.' })
  @ApiValidationError()
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: imageFileFilter }))
  async uploadBanner(@UploadedFile() file?: UploadedImage, @Body('mobile') _mobile?: string) {
    const stored = await this.store(file, false);
    return this.toResponse(stored, file!);
  }

  private async store(file: UploadedImage | undefined, square: boolean) {
    if (!file) throw new BadRequestException('IMAGE_REQUIRED');
    try {
      return square
        ? await this.storage.storeSquareImage({ buffer: file.buffer, mimeType: file.mimetype, originalName: file.originalname })
        : await this.storage.storeImage({ buffer: file.buffer, mimeType: file.mimetype, originalName: file.originalname });
    } catch (error) {
      throw new BadRequestException(imageUploadErrorCode(error));
    }
  }

  private toResponse(stored: { path: string; variants: string[] }, file: UploadedImage) {
    return {
      path: publicStoragePath(stored.path) ?? '',
      variants: stored.variants.map((path) => publicStoragePath(path) ?? ''),
      altText: sanitizePlainText(file.originalname.replace(/\.[^.]+$/, '')).slice(0, 255),
    };
  }
}
