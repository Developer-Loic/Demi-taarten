import { test, expect, type Page } from '@playwright/test';
import { site } from '../src/config/site';
import { wachtOpReveal } from './hulp/beweging';

const sectie = (page: Page) => page.getByTestId('sg-instagram').locator('section[data-instagram]');
const tegels = (page: Page) => sectie(page).locator('.instagram__raster > li');

/** Aantal rijen en kolommen van de tegels (via hun positie). */
async function rasterVorm(page: Page) {
  const boxen = await tegels(page).evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y) };
    }),
  );
  return { kolommen: new Set(boxen.map((b) => b.x)).size, rijen: new Set(boxen.map((b) => b.y)).size };
}

test.describe('S11 – Instagram-sectie', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/stijlgids');
  });

  test('eyebrow "VOLG MIJN BAKSELS", accountnaam in Cormorant italic, 6 tegels en een secundaire volg-knop met icoon', async ({
    page,
  }) => {
    const s = sectie(page);
    const eyebrow = s.locator('.eyebrow');
    await expect(eyebrow).toHaveText('Volg mijn baksels');
    const e = await eyebrow.evaluate((el) => ({ t: getComputedStyle(el).textTransform, k: getComputedStyle(el).color }));
    expect(e.t).toBe('uppercase');
    expect(e.k).toBe('rgb(158, 74, 90)');

    const account = s.getByRole('heading', { level: 2, name: site.instagram.naam });
    await expect(account).toBeVisible();
    const a = await account.evaluate((el) => ({ font: getComputedStyle(el).fontFamily, stijl: getComputedStyle(el).fontStyle }));
    expect(a.font).toMatch(/^"?Cormorant Garamond/);
    expect(a.stijl).toBe('italic');
    await expect(s).toHaveAccessibleName(site.instagram.naam);

    await expect(tegels(page)).toHaveCount(6);

    const volg = s.getByRole('link', { name: /Volg mij op Instagram/ });
    await expect(volg).toBeVisible();
    await expect(volg).toHaveClass(/knop--secundair/);
    await expect(volg.locator('svg.icoon--instagram')).toHaveAttribute('aria-hidden', 'true');
    await expect(volg).toHaveAttribute('href', site.instagram.url);
  });

  test('4 foto-tegels en 2 tekst-tegels uit de data (met de twee quotes)', async ({ page }) => {
    const s = sectie(page);
    await expect(s.locator('[data-ig-tegel="foto"]')).toHaveCount(4);
    const tekst = s.locator('[data-ig-tegel="tekst"]');
    await expect(tekst).toHaveCount(2);
    await expect(tekst.locator('.ig-tegel__quote')).toHaveText(['Op bestelling, met liefde gebakken', 'Elk feest iets zoets']);

    // Poederroze en groen vlak, met strikje.
    const kleuren = await tekst.evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
    expect(kleuren).toEqual(['rgb(243, 225, 218)', 'rgb(31, 61, 54)']);
    await expect(tekst.nth(1).locator('.ig-tegel__quote')).toHaveCSS('color', 'rgb(251, 244, 241)');
    for (const t of await tekst.all()) await expect(t.locator('svg.icoon--strikje')).toHaveAttribute('aria-hidden', 'true');

    // Foto-tegels: afbeelding met beschrijvende alt.
    for (const img of await s.locator('[data-ig-tegel="foto"] img').all()) {
      expect(((await img.getAttribute('alt')) ?? '').length).toBeGreaterThan(15);
    }
  });

  test('foto-tegels en volg-knop openen in een nieuw tabblad (rel=noopener) en hebben een toegankelijke naam', async ({
    page,
  }) => {
    const links = sectie(page).locator('a[href]');
    await expect(links).toHaveCount(5);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /\bnoopener\b/);
      await expect(link).toHaveAccessibleName(/\(opent in een nieuw tabblad\)$/);
    }
    for (const tegel of await sectie(page).locator('[data-ig-tegel="foto"]').all()) {
      const alt = (await tegel.locator('img').getAttribute('alt'))!;
      await expect(tegel).toHaveAccessibleName(`${alt} (opent in een nieuw tabblad)`);
    }
  });

  test('geen verzoeken naar instagram.com en geen Instagram-cookies bij het laden', async ({ page, context }) => {
    const verzoeken: string[] = [];
    page.on('request', (r) => verzoeken.push(r.url()));
    await page.goto('/stijlgids');
    await sectie(page).scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle');
    expect(verzoeken.filter((u) => /instagram\.com|cdninstagram|fbcdn/.test(u))).toEqual([]);
    const cookies = await context.cookies();
    expect(cookies.filter((c) => /instagram|facebook/.test(c.domain))).toEqual([]);
    expect(await page.locator('script[src*="instagram"], iframe[src*="instagram"]').count()).toBe(0);
  });

  test('tegels: hoek --r-md (16px), gap 12px, vierkant', async ({ page }) => {
    const raster = sectie(page).locator('.instagram__raster');
    const gap = await raster.evaluate((el) => ({ r: getComputedStyle(el).rowGap, k: getComputedStyle(el).columnGap }));
    expect(gap).toEqual({ r: '12px', k: '12px' });
    for (const tegel of await sectie(page).locator('.ig-tegel').all()) {
      await expect(tegel).toHaveCSS('border-top-left-radius', '16px');
      const b = (await tegel.boundingBox())!;
      expect(Math.abs(b.width - b.height)).toBeLessThanOrEqual(1);
    }
  });

  test('hover op een foto-tegel: foto zoomt licht, framboos laag (40%) met crème Instagram-icoon', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'mobiel', 'hover met de muis');
    const tegel = sectie(page).locator('[data-ig-tegel="foto"]').first();
    const laag = tegel.locator('.ig-tegel__laag');
    await expect(laag).toHaveCSS('opacity', '0');
    await tegel.hover();
    await expect.poll(() => tegel.locator('img').evaluate((el) => getComputedStyle(el).transform)).toBe('matrix(1.05, 0, 0, 1.05, 0, 0)');
    await expect.poll(() => laag.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    await expect(laag).toHaveCSS('background-color', 'rgba(158, 74, 90, 0.4)');
    await expect(laag.locator('svg.icoon--instagram')).toHaveCSS('color', 'rgb(251, 244, 241)');
  });

  test('raster: 6 op één rij op 1280px, 3×2 vanaf 768px, 2×3 op 375px', async ({ page }, testInfo) => {
    await sectie(page).scrollIntoViewIfNeeded();
    // S35: de tegels komen gestaffeld in beeld; meet de eindstaat.
    await wachtOpReveal(page);
    if (testInfo.project.name === 'desktop') {
      expect(await rasterVorm(page)).toEqual({ kolommen: 6, rijen: 1 });
      await page.setViewportSize({ width: 768, height: 900 });
      expect(await rasterVorm(page)).toEqual({ kolommen: 3, rijen: 2 });
    } else {
      expect(await rasterVorm(page)).toEqual({ kolommen: 2, rijen: 3 });
    }
    const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overloop).toBeLessThanOrEqual(0);
  });
});
