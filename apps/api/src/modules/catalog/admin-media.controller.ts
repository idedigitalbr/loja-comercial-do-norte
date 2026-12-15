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

type UploadedImage = { buffer: Buffer; mimetype: string; originalname: string };

@ApiTags('Admin — Mídia do Catálogo')
@ApiAdminProtected(Permissions.PRODUCTS_WRITE)
@ApiRateLimited()
@UseGuards(SessionGuard, PermissionGuard, PublicRateLimitGuard)
@PublicRateLimit({ limit: 20, windowMs: 60_000 })
@RequirePermissions(Permissions.PRODUCTS_WRITE)
@Controller('admin/media')
export class AdminMediaController {
  constructor(@Inject(LocalFileStorageService) private readonly storage: LocalFileStorageService) {}

  @Post('images')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' }, altText: { type: 'string', maxLength: 255 } } } })
  @ApiOperation({ summary: 'Upload de imagem de produto (máx. 10 MB, gera variantes WebP 480/960/1440)' })
  @ApiCreatedResponse({ description: 'Imagem processada e caminhos públicos retornados.' })
  @ApiValidationError()
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: imageFileFilter,
  }))
  async upload(@UploadedFile() file?: UploadedImage, @Body('altText') altText?: string) {
    if (!file) throw new BadRequestException('IMAGE_REQUIRED');
    let stored;
    try {
      stored = await this.storage.storeImage({
        buffer: file.buffer,
        mimeType: file.mimetype,
        originalName: file.originalname,
      });
    } catch (error) {
      throw new BadRequestException(imageUploadErrorCode(error));
    }
    return this.toResponse(stored, file, altText);
  }

  @Post('brand-images')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' }, altText: { type: 'string', maxLength: 255 } } } })
  @ApiOperation({ summary: 'Upload de imagem quadrada de marca/segmento (máx. 10 MB)' })
  @ApiCreatedResponse({ description: 'Imagem quadrada processada em WebP.' })
  @ApiValidationError()
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: imageFileFilter,
  }))
  async uploadBrandImage(@UploadedFile() file?: UploadedImage, @Body('altText') altText?: string) {
    if (!file) throw new BadRequestException('IMAGE_REQUIRED');
    let stored;
    try {
      stored = await this.storage.storeSquareImage({
        buffer: file.buffer,
        mimeType: file.mimetype,
        originalName: file.originalname,
      });
    } catch (error) {
      throw new BadRequestException(imageUploadErrorCode(error));
    }
    return this.toResponse(stored, file, altText);
  }

  private toResponse(stored: { path: string; variants: string[] }, file: UploadedImage, altText?: string) {
    const rawAlt = altText ? sanitizePlainText(altText).slice(0, 255) : '';
    const fallbackAlt = sanitizePlainText(file.originalname.replace(/\.[^.]+$/, '')).slice(0, 255);
    return {
      path: publicStoragePath(stored.path) ?? '',
      variants: stored.variants.map((path) => publicStoragePath(path) ?? ''),
      altText: rawAlt || fallbackAlt,
    };
  }
}
