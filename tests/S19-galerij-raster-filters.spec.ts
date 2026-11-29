import { test, expect, type Page, type Locator } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parse } from 'yaml';
import { z } from 'astro/zod';
import { GELEGENHEDEN, maakGalerijSchema } from '../src/data/galerij-schema';

const FRAMBOOS = 'rgb(158, 74, 90)';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const yamlPad = path.join(root, 'src/data/galerij.yaml');
const fotos = parse(readFileSync(yamlPad, 'utf8')) as {
  id: string;
  afbeelding: string;
  alt: string;
  bijschrift: string;
  gelegenheid: string;
}[];

const balk = (page: Page) => page.locator('[data-galerij] [data-filterbalk]');
const chip = (page: Page, naam: string) => balk(page).getByRole('button', { name: naam, exact: true });
const zichtbaar = (page: Page) => page.locator('[data-galerij-item]:not([hidden])');
const box = async (l: Locator) => (await l.boundingBox())!;

test.describe('S19 – Galerij: fotoraster en filters', () => {
  test('collectie galerij: geldige velden, min. 12 foto\'s, alle gelegenheden, wisselende hoogtes', async () => {
    const schema = maakGalerijSchema(z.string());
    for (const f of fotos) {
      const r = schema.safeParse(f);
      expect(r.success, `${f.id}: ${r.success ? '' : r.error.message}`).toBe(true);
      expect(existsSync(path.resolve(path.dirname(yamlPad), f.afbeelding)), f.afbeelding).toBe(true);
    }
    expect(fotos.length).toBeGreaterThanOrEqual(12);
    expect(new Set(fotos.map((f) => f.gelegenheid))).toEqual(new Set(GELEGENHEDEN));
    expect(new Set(fotos.map((f) => f.id)).size).toBe(fotos.length);
    // Ongeldige gelegenheid wordt geweigerd
    expect(schema.safeParse({ ...fotos[0], gelegenheid: 'communie' }).success).toBe(false);
    const config = readFileSync(path.join(root, 'src/content.config.ts'), 'utf8');
    expect(config).toMatch(/galerij\s*=\s*defineCollection/);
  });

  test('paginakop met eyebrow GALERIJ en h1 "Een greep uit mijn werk"', async ({ page }) => {
    await page.goto('/galerij');
    const kop = page.locator('[data-paginakop]');
    expect((await kop.locator('.eyebrow').innerText()).trim()).toBe('GALERIJ');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Een greep uit mijn werk');
    await expect(h1.locator('.script')).toHaveText('greep');
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('filterbalk: Alles · Verjaardag · Huwelijk · Babyshower · Brookies · Seizoen; Alles actief', async ({ page }) => {
    await page.goto('/galerij');
    await expect(balk(page).getByRole('button')).toHaveText(['Alles', 'Verjaardag', 'Huwelijk', 'Babyshower', 'Brookies', 'Seizoen']);
    await expect(chip(page, 'Alles')).toHaveAttribute('aria-pressed', 'true');
    await expect(zichtbaar(page)).toHaveCount(fotos.length);
    expect((await box(balk(page))).y).toBeLessThan((await box(page.locator('[data-galerij-raster]'))).y);
  });

  test('klik op Huwelijk: enkel huwelijksfoto\'s, chip aria-pressed, aantal via aria-live', async ({ page }) => {
    await page.goto('/galerij');
    const live = balk(page).locator('[aria-live="polite"]');
    await expect(live).toHaveText(`${fotos.length} foto's`);
    await chip(page, 'Huwelijk').click();
    const n = fotos.filter((f) => f.gelegenheid === 'huwelijk').length;
    await expect(zichtbaar(page)).toHaveCount(n);
    for (const g of await zichtbaar(page).evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.gelegenheid))) {
      expect(g).toBe('huwelijk');
    }
    await expect(chip(page, 'Huwelijk')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(page, 'Huwelijk')).toHaveCSS('background-color', FRAMBOOS);
    await expect(chip(page, 'Alles')).toHaveAttribute('aria-pressed', 'false');
    await expect(live).toHaveText(`${n} foto's`);
    await chip(page, 'Alles').click();
    await expect(zichtbaar(page)).toHaveCount(fotos.length);
  });

  test('masonry met wisselende hoogtes en --r-md; elke foto is een link met het bijschrift als naam en loading="lazy"', async ({ page }) => {
    await page.goto('/galerij');
    const raster = page.locator('[data-galerij-raster]');
    expect(Number(await raster.evaluate((el) => getComputedStyle(el).columnCount))).toBeGreaterThanOrEqual(2);
    const tegels = page.locator('[data-galerij-tegel]');
    await expect(tegels).toHaveCount(fotos.length);
    for (const f of fotos) {
      const link = page.getByRole('link', { name: f.bijschrift, exact: true });
      await expect(link).toHaveCount(1);
      await expect(link).toHaveCSS('border-radius', '16px');
      const img = link.locator('img');
      await expect(img).toHaveAttribute('loading', 'lazy');
      await expect(img).toHaveAttribute('alt', f.alt);
    }
    // Wisselende hoogtes (bij gelijke breedte)
    await page.evaluate(() => document.querySelectorAll('[data-galerij-tegel] img').forEach((i) => ((i as HTMLImageElement).loading = 'eager')));
    await expect.poll(() => tegels.evaluateAll((els) => els.every((e) => (e.querySelector('img') as HTMLImageElement).complete))).toBe(true);
    const hoogtes = await tegels.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
    expect(new Set(hoogtes).size).toBeGreaterThanOrEqual(3);
  });

  test('na het raster volgen de Instagram-sectie en de footer', async ({ page }) => {
    await page.goto('/galerij');
    const ig = page.locator('main [data-instagram]');
    await expect(ig).toHaveCount(1);
    const raster = await box(page.locator('[data-galerij-raster]'));
    expect((await box(ig)).y).toBeGreaterThan(raster.y + raster.height);
    expect(await page.evaluate(() => document.querySelector('main')!.lastElementChild!.matches('[data-instagram]'))).toBe(true);
    expect(await page.evaluate(() => document.querySelector('main')!.nextElementSibling!.matches('footer.site-footer'))).toBe(true);
  });

  test('hover: foto zoomt licht (1.05) met een zachte overlay', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'hover enkel met een muis');
    await page.goto('/galerij');
    const tegel = page.locator('[data-galerij-tegel]').first();
    const laag = tegel.locator('.galerij__laag');
    await expect(laag).toHaveCSS('opacity', '0');
    await tegel.hover();
    await expect.poll(() => tegel.locator('img').evaluate((el) => getComputedStyle(el).transform)).toBe('matrix(1.05, 0, 0, 1.05, 0, 0)');
    await expect.poll(() => laag.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  });

  test('3 kolommen op 1280px, 2 op 375px; chipbalk scrollt zonder horizontale paginascroll', async ({ page }, testInfo) => {
    await page.goto('/galerij');
    await page.evaluate(() => document.querySelectorAll('[data-galerij-tegel] img').forEach((i) => ((i as HTMLImageElement).loading = 'eager')));
    const xs = await page.locator('[data-galerij-item]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
    const kolommen = new Set(xs).size;
    if (testInfo.project.name === 'desktop') expect(kolommen).toBe(3);
    else {
      expect(kolommen).toBe(2);
      const rij = balk(page).locator('[data-filterbalk-chips]');
      await expect(rij).toHaveCSS('overflow-x', 'auto');
      const { sw, cw } = await rij.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth }));
      expect(sw).toBeGreaterThan(cw);
    }
    for (const c of await balk(page).getByRole('button').all()) expect((await box(c)).height).toBeGreaterThanOrEqual(44);
    const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overloop).toBeLessThanOrEqual(0);
  });
});
