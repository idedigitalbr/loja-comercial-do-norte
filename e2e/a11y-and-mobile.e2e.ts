import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

const ADMIN_URL = process.env.ADMIN_URL ?? 'http://127.0.0.1:5179';

const PUBLIC_ROUTES = ['/', '/loja', '/compras', '/login', '/marcas'];

async function assertNoHorizontalOverflow(page: Page, routeLabel: string) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    metrics.scrollWidth,
    `Overflow horizontal detectado em ${routeLabel}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
  ).toBeLessThanOrEqual(metrics.innerWidth + 1);
}

async function assertSemanticLandmarksAndHeadings(page: Page, routeLabel: string) {
  await expect(page.locator('main').first(), `<main> ausente em ${routeLabel}`).toBeAttached();
  await expect(page.locator('h1').first(), `<h1> ausente em ${routeLabel}`).toBeAttached();
}

async function assertImagesHaveAlt(page: Page, routeLabel: string) {
  const missingAlt = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('main img'));
    return imgs
      .filter((img) => img.getAttribute('alt') === null)
      .map((img) => img.getAttribute('src') ?? '(sem src)');
  });
  expect(missingAlt, `Imagens sem atributo alt em ${routeLabel}`).toEqual([]);
}

async function assertFormControlsLabeled(page: Page, routeLabel: string) {
  const unlabeled = await page.evaluate(() => {
    const controls = Array.from(
      document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        'main input:not([type="hidden"]), main select, main textarea',
      ),
    );
    return controls
      .filter((el) => {
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        const hasAria = Boolean(el.getAttribute('aria-label')?.trim() || el.getAttribute('aria-labelledby')?.trim());
        const hasLabel = Boolean(el.labels && el.labels.length > 0);
        const hasTitle = Boolean(el.getAttribute('title')?.trim());
        const hasPlaceholder = Boolean(el.getAttribute('placeholder')?.trim());
        return !(hasAria || hasLabel || hasTitle || hasPlaceholder);
      })
      .map((el) => el.outerHTML.slice(0, 120));
  });
  expect(unlabeled, `Campos de formulário sem label/aria acessível em ${routeLabel}`).toEqual([]);
}

async function assertKeyboardFocusMoves(page: Page, routeLabel: string) {
  await page.keyboard.press('Tab');
  const activeTag = await page.evaluate(() => document.activeElement?.tagName ?? 'BODY');
  expect(activeTag, `Foco via Tab não saiu de BODY em ${routeLabel}`).not.toBe('BODY');
}

test.describe('Acessibilidade e Responsividade Mobile 360px (isolado)', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  for (const routePath of PUBLIC_ROUTES) {
    test(`rota pública ${routePath} sem overflow, com landmarks, alt, labels e foco em 360px`, async ({ page }) => {
      const response = await page.goto(routePath);
      expect(response?.status()).toBe(200);
      await page.waitForLoadState('domcontentloaded');

      await assertNoHorizontalOverflow(page, routePath);
      await assertSemanticLandmarksAndHeadings(page, routePath);
      await assertImagesHaveAlt(page, routePath);
      await assertFormControlsLabeled(page, routePath);
      await assertKeyboardFocusMoves(page, routePath);
    });
  }

  test('painel Admin em 360x800 sem overflow horizontal após login isolado', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[type="email"]').fill('admin@isolated.test');

    const captchaBtn = page.getByRole('button', { name: /verificação de segurança/i });
    if (await captchaBtn.isVisible()) {
      await captchaBtn.click();
      await expect(page.getByText(/verificação de segurança concluída/i)).toBeVisible({ timeout: 5000 });
    }

    await page.getByRole('button', { name: /^continuar$/i }).click();
    const passwordInput = page.locator('input[type="password"]');
    await expect(passwordInput).toBeVisible({ timeout: 10000 });
    await passwordInput.fill('IsolatedTest!2026');

    await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/api/v1/auth/login') && (res.status() === 200 || res.status() === 201),
      ),
      page.getByRole('button', { name: /^entrar$/i }).click(),
    ]);

    await page.waitForURL(`${ADMIN_URL}/`, { timeout: 15000 });
    await assertNoHorizontalOverflow(page, 'Admin /');
    await assertFormControlsLabeled(page, 'Admin /');
    await assertKeyboardFocusMoves(page, 'Admin /');
  });
});
