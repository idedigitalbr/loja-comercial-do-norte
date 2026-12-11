import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalFileStorageService } from './local-file-storage.service';

let storageRoot = '';
let previousStorageRoot: string | undefined;

beforeEach(async () => {
  previousStorageRoot = process.env.STORAGE_ROOT;
  storageRoot = await mkdtemp(join(tmpdir(), 'cn-storage-'));
  process.env.STORAGE_ROOT = storageRoot;
});

afterEach(async () => {
  if (previousStorageRoot === undefined) delete process.env.STORAGE_ROOT;
  else process.env.STORAGE_ROOT = previousStorageRoot;
  await rm(storageRoot, { recursive: true, force: true });
  vi.restoreAllMocks();
});

describe('LocalFileStorageService', () => {
  it('valida o conteúdo real e grava variantes webp + original', async () => {
    const service = new LocalFileStorageService();
    const buffer = await sharp({ create: { width: 800, height: 600, channels: 3, background: '#336699' } })
      .png()
      .toBuffer();

    const stored = await service.storeImage({
      buffer,
      mimeType: 'image/png',
      originalName: 'produto.png',
    });

    expect(stored.path).toMatch(/^uploads\/[0-9a-f-]+\/960\.webp$/);
    expect(stored.variants).toHaveLength(3);
    const folder = join(storageRoot, 'uploads', stored.path.split('/')[1]);
    const files = await readdir(folder);
    expect(files.sort()).toEqual(['1440.webp', '480.webp', '960.webp', 'original.png']);
  });

  it('rejeita conteúdo que não é imagem e não deixa diretório órfão', async () => {
    const service = new LocalFileStorageService();
    await expect(
      service.storeImage({
        buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
        mimeType: 'image/png',
        originalName: 'malicioso.png',
      }),
    ).rejects.toThrow('INVALID_IMAGE_CONTENT');
    const uploads = await readdir(join(storageRoot, 'uploads')).catch(() => []);
    expect(uploads).toEqual([]);
  });

  it('rejeita arquivo acima do limite de tamanho', async () => {
    const service = new LocalFileStorageService();
    await expect(
      service.storeImage({
        buffer: Buffer.alloc(10 * 1024 * 1024 + 1),
        mimeType: 'image/jpeg',
        originalName: 'grande.jpg',
      }),
    ).rejects.toThrow('IMAGE_TOO_LARGE');
  });
});
