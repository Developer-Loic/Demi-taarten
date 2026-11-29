import { test, expect, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parse } from 'yaml';

const POEDER = 'rgb(243, 225, 218)';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const producten = parse(readFileSync(path.join(root, 'src/data/producten.yaml'), 'utf8')) as {
  slug: string;
  naam: string;
  favoriet?: boolean;
}[];
const favorieten = producten.filter((p) => p.favoriet).slice(0, 4);

const box = async (l: Locator) => (await l.boundingBox())!;

test.describe('S15 – Home: favorieten en Over mij-teaser', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('poederroze sectie na de USP-balk met strikje, eyebrow, titel en exact 4 favorieten', async ({ page }) => {
    const sectie = page.locator('[data-favorieten]');
    await expect(sectie).toHaveCSS('background-color', POEDER);
    // Staat direct na de USP-balk
    const volgorde = await page.evaluate(() => {
      const usp = document.querySelector('[data-usp-balk]')!;
      return usp.nextElementSibling?.hasAttribute('data-favorieten');
    });
    expect(volgorde).toBe(true);

    await expect(sectie.locator('[data-ornament="strik"]').first()).toHaveAttribute('aria-hidden', 'true');
    const eyebrow = sectie.locator('.eyebrow');
    expect((await eyebrow.innerText()).trim()).toBe('UIT HET AANBOD');
    const titel = sectie.getByRole('heading', { level: 2, name: 'Onze favorieten' });
    await expect(titel.locator('.script')).toHaveText('favorieten');

    const kaarten = sectie.locator('article.productkaart');
    await expect(kaarten).toHaveCount(4);
    expect(favorieten).toHaveLength(4);
    const ids = await kaarten.evaluateAll((els) => els.map((e) => e.id));
    expect(ids.sort()).toEqual(favorieten.map((p) => p.slug).sort());
  });

  test('secundaire knop "Volledig aanbod" naar /aanbod onder de kaarten', async ({ page }) => {
    const sectie = page.locator('[data-favorieten]');
    const knop = sectie.getByRole('link', { name: 'Volledig aanbod' });
    await expect(knop).toHaveAttribute('href', '/aanbod');
    await expect(knop).toHaveClass(/knop--secundair/);
    const rij = await box(sectie.locator('[data-favorieten-rij]'));
    expect((await box(knop)).y).toBeGreaterThan(rij.y + rij.height - 1);
  });

  test('de allergenen-knop opent het paneel van het juiste product', async ({ page }) => {
    const p = favorieten[1];
    const kaart = page.locator(`[data-favorieten] article#${p.slug}`);
    const knop = kaart.getByRole('button', { name: 'Allergenen' });
    await knop.scrollIntoViewIfNeeded();
    await knop.click();
    const paneel = page.locator(`dialog#allergenen-${p.slug}`);
    await expect(paneel).toBeVisible();
    await expect(paneel.getByRole('heading', { level: 2 })).toHaveText(p.naam);
    await expect(knop).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(paneel).toBeHidden();
    await expect(knop).toBeFocused();
  });

  test('Over mij-teaser: foto, eyebrow, titel met accent, tekst, strikje en primaire knop naar /over-mij', async ({ page }) => {
    const teaser = page.locator('[data-over-mij-teaser]');
    const foto = teaser.locator('img');
    await expect(foto).toHaveAttribute('alt', /.{15,}/);
    await expect(foto).toHaveAttribute('loading', 'lazy');
    expect((await teaser.locator('.eyebrow').innerText()).trim()).toBe('OVER MIJ');
    const titel = teaser.getByRole('heading', { level: 2, name: 'Meer dan taart, een moment' });
    await expect(titel.locator('.script')).toHaveText('een moment');
    const zinnen = (await teaser.locator('p:not(.eyebrow)').allInnerTexts()).join(' ').match(/[.!?](\s|$)/g) ?? [];
    expect(zinnen.length).toBeGreaterThanOrEqual(2);
    expect(zinnen.length).toBeLessThanOrEqual(3);
    await expect(teaser.locator('[data-ornament="strik"]')).toHaveCount(1);
    const knop = teaser.getByRole('link', { name: 'Meer over mij' });
    await expect(knop).toHaveAttribute('href', '/over-mij');
    await expect(knop).toHaveClass(/knop--primair/);
    // Staat na de favorieten
    expect(await page.evaluate(() => document.querySelector('[data-favorieten]')!.nextElementSibling?.hasAttribute('data-over-mij-teaser'))).toBe(true);
  });

  test('1280px: 4 kaarten in 4 kolommen, teaser 50/50 met foto links', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktopweergave');
    const kaarten = page.locator('[data-favorieten] article.productkaart');
    const posities = await kaarten.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ x: Math.round(r.left), y: Math.round(r.top), r: Math.round(r.right) })));
    expect(new Set(posities.map((p) => p.y)).size).toBe(1);
    expect(new Set(posities.map((p) => p.x)).size).toBe(4);
    expect(Math.max(...posities.map((p) => p.r))).toBeLessThanOrEqual(1280);

    const media = await box(page.locator('.teaser__media'));
    const tekst = await box(page.locator('.teaser__tekst'));
    expect(media.x).toBe(0);
    expect(Math.abs(media.width - 640)).toBeLessThanOrEqual(1);
    expect(tekst.x).toBeGreaterThanOrEqual(media.x + media.width - 1);
  });

  test('375px: carrousel met scroll-snap, kaart 78–85% breed, volgende deels zichtbaar, geen horizontale paginascroll; teaser foto eerst', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobiel', 'mobiele weergave');
    const rij = page.locator('[data-favorieten-rij]');
    await expect(rij).toHaveCSS('scroll-snap-type', 'x mandatory');
    await expect(rij).toHaveCSS('overflow-x', 'auto');
    const items = rij.locator('> li');
    await expect(items.first()).toHaveCSS('scroll-snap-align', 'start');
    const b1 = await box(items.nth(0));
    const b2 = await box(items.nth(1));
    const vw = page.viewportSize()!.width;
    expect(b1.width / vw).toBeGreaterThanOrEqual(0.78);
    expect(b1.width / vw).toBeLessThanOrEqual(0.85);
    expect(b2.x).toBeLessThan(vw); // volgende kaart deels zichtbaar
    expect(b2.x + b2.width).toBeGreaterThan(vw);

    const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overloop).toBeLessThanOrEqual(0);

    const media = await box(page.locator('.teaser__media'));
    const titel = await box(page.locator('#teaser-titel'));
    expect(media.y + media.height).toBeLessThanOrEqual(titel.y);
  });

  test('toetsenbord: Tab naar de knoppen van een kaart schuift die kaart in beeld', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobiel', 'de carrousel bestaat enkel op mobiel');
    const rij = page.locator('[data-favorieten-rij]');
    // Focus op de laatste knop vóór de carrousel en tab dan door naar de 4e kaart
    await page.getByRole('link', { name: 'Bestel nu' }).first().focus();
    const laatste = page.locator('[data-favorieten] article.productkaart').nth(3);
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      const binnen = await laatste.evaluate((el) => el.contains(document.activeElement));
      if (binnen) break;
    }
    expect(await laatste.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    await expect.poll(async () => rij.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    const actief = await page.evaluate(() => {
      const r = document.activeElement!.getBoundingClientRect();
      return { l: r.left, r: r.right };
    });
    expect(actief.l).toBeGreaterThanOrEqual(0);
    expect(actief.r).toBeLessThanOrEqual(page.viewportSize()!.width);
  });
});
