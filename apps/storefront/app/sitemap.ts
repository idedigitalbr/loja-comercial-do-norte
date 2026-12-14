import type { MetadataRoute } from 'next';
import { getBrands, getCategories, getEvents, getPosts, getProducts, getSegments, getTags } from '@/lib/api';
import { SITE_URL } from '@/lib/seo/metadata';

export const dynamic = 'force-dynamic';

/** Sitemap público: apenas conteúdos publicados (DRAFT nunca aparece; /cotacao fora, pois está bloqueado no robots.txt). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, brands, segments, tags, firstPostsPage, events] = await Promise.all([
    getProducts(),
    getCategories(),
    getBrands(),
    getSegments(),
    getTags(),
    getPosts({ page: 1, pageSize: 100 }),
    getEvents(),
  ]);

  // Posts publicados paginados (teto defensivo de 10 páginas x 100 itens).
  const posts = [...firstPostsPage.items];
  if (firstPostsPage.totalPages > 1) {
    const extraPages = Math.min(firstPostsPage.totalPages - 1, 9);
    for (let page = 2; page <= extraPages + 1; page += 1) {
      const nextPage = await getPosts({ page, pageSize: 100 });
      posts.push(...nextPage.items);
    }
  }

  const isPublished = (status?: string | null) =>
    !status || status.toUpperCase() !== 'DRAFT';

  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/loja`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/marcas`, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${SITE_URL}/segmentos`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${SITE_URL}/eventos`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/eventos/workshops/aulas-confeitaria`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/post`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/video`, changeFrequency: 'monthly', priority: 0.8 },
  ];

  for (const category of categories) {
    entries.push({ url: `${SITE_URL}/categoria/${category.slug}`, changeFrequency: 'weekly', priority: 0.7 });
  }
  for (const brand of brands) {
    entries.push({ url: `${SITE_URL}/marca/${brand.slug}`, changeFrequency: 'weekly', priority: 0.5 });
  }
  for (const segment of segments) {
    entries.push({ url: `${SITE_URL}/segmento/${segment.slug}`, changeFrequency: 'weekly', priority: 0.6 });
  }
  for (const tag of tags) {
    entries.push({ url: `${SITE_URL}/tag/${tag.slug}`, changeFrequency: 'weekly', priority: 0.5 });
  }
  for (const product of products) {
    entries.push({ url: `${SITE_URL}/produto/${product.slug}`, changeFrequency: 'weekly', priority: 0.8 });
  }
  for (const post of posts.filter((item) => isPublished(item.status))) {
    entries.push({
      url: `${SITE_URL}/post/${post.slug}`,
      changeFrequency: 'weekly',
      priority: 0.7,
      ...(post.publishedAt ? { lastModified: new Date(post.publishedAt) } : {}),
    });
  }
  for (const event of events.filter((item) => isPublished(item.status))) {
    entries.push({
      url: `${SITE_URL}/evento/${event.slug}`,
      changeFrequency: 'weekly',
      priority: 0.7,
      ...(event.eventDate ? { lastModified: new Date(event.eventDate) } : {}),
    });
  }
  return entries;
}
