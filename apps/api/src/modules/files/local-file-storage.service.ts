import { BadRequestException, Injectable, PayloadTooLargeException } from '@nestjs/common';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { resolveApiStorageRoot } from './storage-root';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_DIMENSION = 12_000;
const MAX_INPUT_PIXELS = 40_000_000;
const FORMAT_EXTENSIONS: Record<string, string> = {
  jpeg: '.jpg',
  png: '.png',
  webp: '.webp',
};
const KNOWN_ERRORS = new Set([
  'UNSUPPORTED_IMAGE_TYPE',
  'IMAGE_TOO_LARGE',
  'INVALID_IMAGE_NAME',
  'INVALID_IMAGE_CONTENT',
  'IMAGE_DIMENSIONS_TOO_LARGE',
]);

export type UploadInput = {
  buffer: Uint8Array;
  mimeType: string;
  originalName: string;
};

@Injectable()
export class LocalFileStorageService {
  private readonly rootDirectory = join(resolveApiStorageRoot(), 'uploads');

  async storeImage(input: UploadInput): Promise<{ path: string; variants: string[] }> {
    return this.storeImageVariants(input, false);
  }

  async storeSquareImage(input: UploadInput): Promise<{ path: string; variants: string[] }> {
    return this.storeImageVariants(input, true);
  }

  private async storeImageVariants(input: UploadInput, square: boolean): Promise<{ path: string; variants: string[] }> {
    if (!input.buffer.byteLength || input.buffer.byteLength > MAX_FILE_SIZE) {
      throw new PayloadTooLargeException('IMAGE_TOO_LARGE');
    }
    if (!input.originalName.includes('.')) throw new BadRequestException('INVALID_IMAGE_NAME');

    const folder = join(this.rootDirectory, randomUUID());
    try {
      // O mimetype informado pelo cliente é apenas um pré-filtro. O formato,
      // as dimensões e a integridade são validados pelo decoder do Sharp.
      const source = sharp(input.buffer, {
        failOn: 'error',
        limitInputPixels: MAX_INPUT_PIXELS,
      });
      const metadata = await source.metadata();
      const extension = metadata.format ? FORMAT_EXTENSIONS[metadata.format] : undefined;
      if (!extension) throw new BadRequestException('INVALID_IMAGE_CONTENT');
      if (!metadata.width || !metadata.height) throw new BadRequestException('INVALID_IMAGE_CONTENT');
      if (
        metadata.width > MAX_DIMENSION ||
        metadata.height > MAX_DIMENSION ||
        metadata.width * metadata.height > MAX_INPUT_PIXELS
      ) {
        throw new BadRequestException('IMAGE_DIMENSIONS_TOO_LARGE');
      }

      await mkdir(folder, { recursive: true });
      const variants: string[] = [];
      for (const width of [480, 960, 1440]) {
        const filename = `${width}.webp`;
        await source
          .clone()
          .resize(
            square
              ? { width, height: width, fit: 'cover', position: 'centre' }
              : { width, withoutEnlargement: true },
          )
          .webp({ quality: 82 })
          .toFile(join(folder, filename));
        variants.push(this.relativePath(join(folder, filename)));
      }

      const originalFilename = `original${extension}`;
      await writeFile(join(folder, originalFilename), input.buffer);
      return {
        path: this.relativePath(join(folder, '960.webp')),
        variants,
      };
    } catch (error) {
      // Não deixar diretórios órfãos quando o decoder rejeita o conteúdo.
      await rm(folder, { recursive: true, force: true }).catch(() => undefined);
      if (error instanceof Error && KNOWN_ERRORS.has(error.message)) throw error;
      throw new BadRequestException('INVALID_IMAGE_CONTENT');
    }
  }

  private relativePath(filePath: string): string {
    return relative(resolveApiStorageRoot(), filePath).replaceAll('\\', '/');
  }
}
