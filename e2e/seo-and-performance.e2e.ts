import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

/**
 * Regressão de SEO/Performance (somente leitura).
 * Roda no modo isolado (`E2E_MODE=isolated`, loopback) ou contra o ambiente público
 * apenas com GET — ver e2e/environment.mjs e e2e/safety.test.mjs.
 */

async function expectSeoBasics(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.status()).toBe(200);

  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(canonical, `canonical em ${path}`).toBeTruthy();
  expect(canonical).not.toContain('localhost');

  for (const meta of ['og:title', 'og:description', 'og:url', 'twitter:card']) {
    const isTwitter = meta.startsWith('twitter:');
    const selector = isTwitter
      ? `meta[name="${meta}"]`
      : `meta[property="${meta}"]`;
    const content = await page.locator(selector).first().getAttribute('content');
    expect(content, `${meta} em ${path}`).toBeTruthy();
  }

  const descriptions = await page
    .locator('meta[name="description"]')
    .first()
    .getAttribute('content');
  expect(descriptions ?? '').not.toContain('<');
  expect(descriptions ?? '').not.toContain('</');

  await expect(page.locator('h1').first()).toBeAttached();

  const images = page.locator('main img');
  const count = await images.count();
  for (let i = 0; i < Math.min(count, 10); i += 1) {
    const alt = await images.nth(i).getAttribute('alt');
    expect(alt === null || alt.length > 0, `img[${i}] sem alt em ${path}`).toBe(true);
  }
}

test.describe('SEO e performance pública', () => {
  test('home tem canonical/OG/Twitter, um H1 e JSON-LD Organization/WebSite', async ({ page }) => {
    await expectSeoBasics(page, '/');

    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
    expect(jsonLd.length).toBeGreaterThanOrEqual(2);
    const parsed = jsonLd.map((text) => JSON.parse(text) as Record<string, unknown>);
    const types = parsed.map((item) => item['@type']);
    expect(types).toContain('Organization');
    expect(types).toContain('WebSite');
  });

  test('catálogo /loja expõe CollectionPage e BreadcrumbList', async ({ page }) => {
    await expectSeoBasics(page, '/loja');
    const types = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) =>
        nodes.map((node) => (JSON.parse(node.textContent ?? '{}') as Record<string, unknown>)['@type']),
      );
    expect(types).toContain('CollectionPage');
    expect(types).toContain('BreadcrumbList');
  });

  test('sacola /compras não é indexável', async ({ page }) => {
    const response = await page.goto('/compras');
    expect(response?.status()).toBe(200);
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots ?? '').toContain('noindex');
  });

  test('robots.txt e sitemap.xml coerentes (sem /cotacao no sitemap)', async ({ page }) => {
    const robotsResponse = await page.goto('/robots.txt');
    expect(robotsResponse?.status()).toBe(200);
    const robotsText = (await robotsResponse?.text()) ?? '';
    expect(robotsText).toContain('/compras');
    expect(robotsText).toContain('/cotacao');
    expect(robotsText).toContain('sitemap.xml');
    expect(robotsText).not.toContain('localhost');

    const sitemapResponse = await page.goto('/sitemap.xml');
    expect(sitemapResponse?.status()).toBe(200);
    const sitemapText = (await sitemapResponse?.text()) ?? '';
    expect(sitemapText).not.toContain('localhost');
    expect(sitemapText).not.toMatch(/\/cotacao[<.\s]/);
  });

  test('produto (quando houver) expõe Product sem preço fictício em cotação', async ({ page }) => {
    const response = await page.goto('/loja');
    expect(response?.status()).toBe(200);
    const firstProduct = page.locator('a[href^="/produto/"]').first();
    if ((await firstProduct.count()) === 0) {
      test.skip(true, 'Catálogo sem produtos neste ambiente');
    }
    await firstProduct.click();
    await page.waitForURL(/\/produto\//);

    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((node) => JSON.parse(node.textContent ?? '{}') as Record<string, unknown>));
    const product = jsonLd.find((item) => item['@type'] === 'Product');
    expect(product, 'JSON-LD Product na página do produto').toBeTruthy();
    expect(product).not.toHaveProperty('aggregateRating');
    if (product && 'offers' in product) {
      const offers = product.offers as Record<string, unknown>;
      expect(offers.price).toBeTruthy();
      expect(offers.priceCurrency).toBe('BRL');
    }
  });
});
