import { test, expect, type Page, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parse } from 'yaml';
import { wachtOpAnimaties } from './hulp/beweging';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fotos = parse(readFileSync(path.join(root, 'src/data/galerij.yaml'), 'utf8')) as { gelegenheid: string }[];
const TOTAAL = fotos.length;
const HUWELIJK = fotos.filter((f) => f.gelegenheid === 'huwelijk').length;

const lightbox = (page: Page) => page.locator('dialog[data-lightbox]');
const tegels = (page: Page) => page.locator('[data-galerij-item]:not([hidden]) [data-galerij-tegel]');
const teller = (page: Page) => lightbox(page).locator('[data-lightbox-teller]');
const bijschrift = (page: Page) => lightbox(page).locator('[data-lightbox-bijschrift]');
const box = async (l: Locator) => (await l.boundingBox())!;

async function open(page: Page, i: number) {
  const tegel = tegels(page).nth(i);
  await tegel.scrollIntoViewIfNeeded();
  await tegel.click();
  await expect(lightbox(page)).toBeVisible();
  // S39: de foto groeit eerst vanuit de tegel; meet pas daarna.
  await expect(lightbox(page).locator('[data-lightbox-foto]')).not.toHaveCSS('opacity', '0');
  await page.waitForTimeout(50);
  await wachtOpAnimaties(page);
  return tegel;
}

async function veeg(page: Page, van: number, naar: number) {
  const cdp = await page.context().newCDPSession(page);
  const y = 300;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: van, y }] });
  for (let i = 1; i <= 5; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: van + ((naar - van) * i) / 5, y }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

test.describe('S20 – Galerij: lightbox', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/galerij');
  });

  test('klik op een foto opent een modale <dialog> met foto, bijschrift (Cormorant italic), teller en knoppen met naam', async ({ page }) => {
    const tegel = await open(page, 2);
    const lb = lightbox(page);
    expect(await lb.evaluate((d: HTMLDialogElement) => d.open && d.matches(':modal'))).toBe(true);
    await expect(lb.locator('[data-lightbox-foto]')).toBeVisible();
    await expect(bijschrift(page)).toHaveText((await tegel.getAttribute('data-bijschrift'))!);
    await expect(bijschrift(page)).toHaveCSS('font-style', 'italic');
    expect(await bijschrift(page).evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^"?Cormorant Garamond/);
    await expect(teller(page)).toHaveText(`3 / ${TOTAAL}`);
    await expect(lb.getByRole('button', { name: 'Vorige foto' })).toBeVisible();
    await expect(lb.getByRole('button', { name: 'Volgende foto' })).toBeVisible();
    await expect(lb.getByRole('button', { name: 'Sluiten' })).toBeVisible();
  });

  test('pijltjestoetsen en knoppen bladeren, de teller volgt en loopt rond', async ({ page }) => {
    await open(page, 0);
    await expect(teller(page)).toHaveText(`1 / ${TOTAAL}`);
    await page.keyboard.press('ArrowRight');
    await expect(teller(page)).toHaveText(`2 / ${TOTAAL}`);
    await expect(bijschrift(page)).toHaveText((await tegels(page).nth(1).getAttribute('data-bijschrift'))!);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(teller(page)).toHaveText(`${TOTAAL} / ${TOTAAL}`); // vóór de eerste komt de laatste
    await lightbox(page).getByRole('button', { name: 'Volgende foto' }).click();
    await expect(teller(page)).toHaveText(`1 / ${TOTAAL}`); // na de laatste komt de eerste
    await lightbox(page).getByRole('button', { name: 'Vorige foto' }).click();
    await expect(teller(page)).toHaveText(`${TOTAAL} / ${TOTAAL}`);
  });

  test('met een actieve filter bladert de lightbox enkel door de zichtbare foto\'s', async ({ page }) => {
    await page.locator('[data-filterbalk]').getByRole('button', { name: 'Huwelijk', exact: true }).click();
    await expect(tegels(page)).toHaveCount(HUWELIJK);
    const namen = await tegels(page).evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.bijschrift));
    await open(page, 0);
    for (let i = 0; i < HUWELIJK; i++) {
      await expect(teller(page)).toHaveText(`${i + 1} / ${HUWELIJK}`);
      await expect(bijschrift(page)).toHaveText(namen[i]!);
      await page.keyboard.press('ArrowRight');
    }
    await expect(teller(page)).toHaveText(`1 / ${HUWELIJK}`);
  });

  test('Esc, × en een klik naast de foto sluiten; de aangeklikte foto krijgt weer focus', async ({ page }) => {
    const tegel = await open(page, 1);
    await page.keyboard.press('Escape');
    await expect(lightbox(page)).toBeHidden();
    await expect(tegel).toBeFocused();

    await open(page, 1);
    await lightbox(page).getByRole('button', { name: 'Sluiten' }).click();
    await expect(lightbox(page)).toBeHidden();
    await expect(tegel).toBeFocused();

    await open(page, 1);
    // Klik op het donkere vlak naast de foto (linksonder in het podium, weg van knoppen)
    const lb = await box(lightbox(page));
    await page.mouse.click(lb.x + 8, lb.y + lb.height / 2 - 80);
    await expect(lightbox(page)).toBeHidden();
    await expect(tegel).toBeFocused();

    // Een klik op de foto zelf sluit niet
    await open(page, 1);
    await lightbox(page).locator('[data-lightbox-foto]').click();
    await expect(lightbox(page)).toBeVisible();
  });

  test('de grote foto laadt in een groter formaat dan de tegel en heeft dezelfde alt', async ({ page }) => {
    const tegel = await open(page, 0);
    const groot = lightbox(page).locator('[data-lightbox-foto]');
    await expect.poll(() => groot.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
    const klein = tegel.locator('img');
    await expect.poll(() => klein.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
    const g = await groot.evaluate((i: HTMLImageElement) => i.naturalWidth);
    const k = await klein.evaluate((i: HTMLImageElement) => i.naturalWidth);
    expect(g).toBeGreaterThan(k);
    expect(g).toBeGreaterThanOrEqual(1200);
    await expect(groot).toHaveAttribute('alt', (await klein.getAttribute('alt'))!);
  });

  test('375px: volledig scherm en vegen bladert; 1280px: foto gecentreerd met pijlen links en rechts', async ({ page }, testInfo) => {
    await open(page, 0);
    const lb = await box(lightbox(page));
    const vp = page.viewportSize()!;
    const foto = await box(lightbox(page).locator('[data-lightbox-foto]'));
    if (testInfo.project.name === 'mobiel') {
      expect(lb.x).toBe(0);
      expect(lb.y).toBe(0);
      expect(lb.width).toBe(vp.width);
      expect(lb.height).toBe(vp.height);
      await veeg(page, 300, 80); // naar links → volgende
      await expect(teller(page)).toHaveText(`2 / ${TOTAAL}`);
      await veeg(page, 80, 300); // naar rechts → vorige
      await expect(teller(page)).toHaveText(`1 / ${TOTAAL}`);
      await veeg(page, 80, 300);
      await expect(teller(page)).toHaveText(`${TOTAAL} / ${TOTAAL}`);
      await expect(lightbox(page)).toBeVisible(); // vegen sluit niet
    } else {
      const midden = foto.x + foto.width / 2;
      expect(Math.abs(midden - vp.width / 2)).toBeLessThanOrEqual(2);
      const vorige = await box(lightbox(page).getByRole('button', { name: 'Vorige foto' }));
      const volgende = await box(lightbox(page).getByRole('button', { name: 'Volgende foto' }));
      expect(vorige.x + vorige.width).toBeLessThanOrEqual(foto.x);
      expect(volgende.x).toBeGreaterThanOrEqual(foto.x + foto.width);
      const fotoMidY = foto.y + foto.height / 2;
      expect(Math.abs(vorige.y + vorige.height / 2 - fotoMidY)).toBeLessThan(60);
    }
  });
});
