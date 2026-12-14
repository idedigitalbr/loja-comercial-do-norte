import { describe, expect, it } from 'vitest';
import { isUnoptimizedImageSrc } from './image-utils';

describe('isUnoptimizedImageSrc', () => {
  it('mantém otimização Next.js para imagens locais em /assets/', () => {
    expect(isUnoptimizedImageSrc('/assets/nort-segmentos.png')).toBe(false);
    expect(isUnoptimizedImageSrc('/assets/HOME Vitrine/S3-CARDS-Categorias/3d/01-ofertas-do-dia.png')).toBe(false);
  });

  it('mantém unoptimized para /storage/, data:, blob: e URLs externas', () => {
    expect(isUnoptimizedImageSrc('/storage/uploads/cn-cat/produto/960.webp')).toBe(true);
    expect(isUnoptimizedImageSrc('data:image/png;base64,abc')).toBe(true);
    expect(isUnoptimizedImageSrc('blob:https://comercialdonorte.com.br/123')).toBe(true);
    expect(isUnoptimizedImageSrc('https://cdn.exemplo.com/foto.webp')).toBe(true);
    expect(isUnoptimizedImageSrc(null)).toBe(true);
  });
});
