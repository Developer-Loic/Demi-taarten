import { test, expect, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parse } from 'yaml';

const POEDER = 'rgb(243, 225, 218)';
const GROEN = 'rgb(31, 61, 54)';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const producten = parse(readFileSync(path.join(root, 'src/data/producten.yaml'), 'utf8')) as { slug: string; naam: string }[];

const box = async (l: Locator) => (await l.boundingBox())!;

test.describe('S17 – Aanbod: productoverzicht', () => {
  test('poederroze paginakop met eyebrow, h1 met accent, intro en strikje', async ({ page }) => {
    await page.goto('/aanbod');
    const kop = page.locator('[data-paginakop]');
    await expect(kop).toHaveCSS('background-color', POEDER);
    expect((await kop.locator('.eyebrow').innerText()).trim()).toBe('AANBOD');
    const h1 = kop.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Onze lekkernijen');
    await expect(h1.locator('.script')).toHaveText('lekkernijen');
    await expect(page.locator('h1')).toHaveCount(1);
    expect((await kop.locator('.paginakop__intro').innerText()).length).toBeGreaterThan(20);
    await expect(kop.locator('[data-ornament="strik"]')).toHaveCount(1);
  });

  test('alle producten uit de data staan als kaart in het raster, elk met de slug als id', async ({ page }) => {
    await page.goto('/aanbod');
    const kaarten = page.locator('[data-aanbod-raster] article.productkaart');
    await expect(kaarten).toHaveCount(producten.length);
    const ids = await kaarten.evaluateAll((els) => els.map((e) => e.id));
    expect(ids.sort()).toEqual(producten.map((p) => p.slug).sort());
  });

  test('/aanbod#[slug] scrolt naar die kaart, niet verborgen onder de sticky header of filterbalk', async ({ page }) => {
    const p = producten[producten.length - 1];
    await page.goto(`/aanbod#${p.slug}`);
    const kaart = page.locator(`article#${p.slug}`);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await expect
      .poll(async () => {
        const headerOnder = await page.locator('header.site-header').evaluate((el) => el.getBoundingClientRect().bottom);
        const balk = page.locator('[data-filterbalk]');
        const balkOnder = (await balk.isVisible()) ? await balk.evaluate((el) => el.getBoundingClientRect().bottom) : 0;
        const top = await kaart.evaluate((el) => el.getBoundingClientRect().top);
        return top >= Math.max(headerOnder, balkOnder);
      })
      .toBe(true);
    const marge = await kaart.evaluate((el) => parseFloat(getComputedStyle(el).scrollMarginTop));
    const padding = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop));
    const headerHoogte = await page.locator('.header-plek').evaluate((el) => el.getBoundingClientRect().height);
    // scroll-padding (html) + scroll-margin (kaart) samen ≥ hoogte van de header
    expect(marge + padding).toBeGreaterThanOrEqual(headerHoogte);
  });

  test('de allergenen-knop op elke kaart opent het paneel van dat product', async ({ page }) => {
    await page.goto('/aanbod');
    for (const p of [producten[0], producten[producten.length - 1]]) {
      const knop = page.locator(`article#${p.slug}`).getByRole('button', { name: 'Allergenen' });
      await knop.click();
      const paneel = page.locator(`dialog#allergenen-${p.slug}`);
      await expect(paneel).toBeVisible();
      await expect(paneel.getByRole('heading', { level: 2 })).toHaveText(p.naam);
      await paneel.getByRole('button', { name: 'Sluiten' }).click();
      await expect(paneel).toBeHidden();
    }
  });

  test('na het raster: glas-kaart "Iets anders in gedachten?" met knop naar /contact, daarna CTA-band en footer', async ({ page }) => {
    await page.goto('/aanbod');
    const kaart = page.locator('[data-op-maat]');
    await expect(kaart).toHaveClass(/glass/);
    const titel = kaart.getByRole('heading', { level: 2 });
    await expect(titel).toHaveText('Iets anders in gedachten?');
    await expect(titel.locator('.script')).toHaveText('gedachten');
    await expect(kaart).toContainText('Ik maak ook desserts op maat voor jouw gelegenheid.');
    const knop = kaart.getByRole('link', { name: 'Contacteer me' });
    await expect(knop).toHaveAttribute('href', '/contact');
    await expect(knop).toHaveClass(/knop--primair/);

    const raster = await box(page.locator('[data-aanbod-raster]'));
    expect((await box(kaart)).y).toBeGreaterThan(raster.y + raster.height);

    const cta = page.locator('main section[data-cta-band]');
    await expect(cta).toHaveCSS('background-color', GROEN);
    await expect(cta.getByRole('link', { name: 'Bestel op maat' })).toBeVisible();
    expect((await box(cta)).y).toBeGreaterThan((await box(kaart)).y);
    expect(await page.evaluate(() => document.querySelector('main')!.lastElementChild!.matches('[data-cta-band]'))).toBe(true);
    expect(await page.evaluate(() => document.querySelector('main')!.nextElementSibling!.matches('footer.site-footer'))).toBe(true);
  });

  test('raster: 3 kolommen op 1280px, 1 kolom op 375px, 2 vanaf 480px; kop compacter op mobiel', async ({ page }, testInfo) => {
    await page.goto('/aanbod');
    const kolommen = async () =>
      new Set(
        await page.locator('[data-aanbod-raster] > li').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left))),
      ).size;
    const kopHoogte = async () => (await box(page.locator('[data-paginakop]'))).height;
    if (testInfo.project.name === 'desktop') {
      expect(await kolommen()).toBe(3);
      const desktop = await kopHoogte();
      await page.setViewportSize({ width: 375, height: 800 });
      expect(await kopHoogte()).toBeLessThan(desktop);
    } else {
      expect(await kolommen()).toBe(1);
      await page.setViewportSize({ width: 480, height: 800 });
      expect(await kolommen()).toBe(2);
    }
    const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overloop).toBeLessThanOrEqual(0);
  });
});
