/**
 * Determina se uma URL de imagem deve ignorar o Next.js Image Optimizer.
 * Imagens locais em /assets/ passam pelo optimizer (AVIF/WebP + resize por sizes).
 * Imagens de /storage/, data:, blob: e URLs externas absolutas permanecem unoptimized.
 */
export function isUnoptimizedImageSrc(src: string | null | undefined): boolean {
  if (!src) return true;
  return (
    src.startsWith('data:') ||
    src.startsWith('blob:') ||
    src.startsWith('/storage/') ||
    src.includes('/storage/') ||
    src.startsWith('http://') ||
    src.startsWith('https://')
  );
}
