import { test, expect, type Page, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parse } from 'yaml';

const FRAMBOOS = 'rgb(158, 74, 90)';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const producten = parse(readFileSync(path.join(root, 'src/data/producten.yaml'), 'utf8')) as {
  slug: string;
  categorie: string;
  labels?: string[];
}[];
const heeft = (p: (typeof producten)[number], l: string) => (p.labels ?? []).includes(l);

const balk = (page: Page) => page.locator('[data-filterbalk]');
const chip = (page: Page, naam: string) => balk(page).getByRole('button', { name: naam, exact: true });
const zichtbareSlugs = (page: Page) =>
  page.locator('[data-aanbod-item]:not([hidden]) article.productkaart').evaluateAll((els) => els.map((e) => e.id).sort());
const slugs = (lijst: typeof producten) => lijst.map((p) => p.slug).sort();
const box = async (l: Locator) => (await l.boundingBox())!;

test.describe('S18 – Aanbod: filteren', () => {
  test('filterbalk: categorie-chips, scheidingslijn en schakel-chips Vegan en Glutenvrij', async ({ page }) => {
    await page.goto('/aanbod');
    await expect(balk(page)).toBeVisible();
    await expect(balk(page).getByRole('group', { name: 'Soort' }).getByRole('button')).toHaveText([
      'Alles',
      'Cakes',
      'Brookies',
      'Cupcakes',
      'Taarten',
      'Overige',
    ]);
    await expect(balk(page).locator('.filterbalk__scheiding')).toBeVisible();
    await expect(balk(page).getByRole('group', { name: 'Dieet' }).getByRole('button')).toHaveText(['Vegan', 'Glutenvrij']);
    // Staat boven het raster
    expect((await box(balk(page))).y).toBeLessThan((await box(page.locator('[data-aanbod-raster]'))).y);
  });

  test('standaard is "Alles" actief en zijn alle producten zichtbaar', async ({ page }) => {
    await page.goto('/aanbod');
    await expect(chip(page, 'Alles')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(page, 'Vegan')).toHaveAttribute('aria-pressed', 'false');
    expect(await zichtbareSlugs(page)).toEqual(slugs(producten));
  });

  test('klik op "Brookies": enkel brookies, chip aria-pressed en framboos, "Alles" niet meer', async ({ page }) => {
    await page.goto('/aanbod');
    await chip(page, 'Brookies').click();
    expect(await zichtbareSlugs(page)).toEqual(slugs(producten.filter((p) => p.categorie === 'brookies')));
    await expect(chip(page, 'Brookies')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(page, 'Brookies')).toHaveCSS('background-color', FRAMBOOS);
    await expect(chip(page, 'Alles')).toHaveAttribute('aria-pressed', 'false');
    expect(await chip(page, 'Alles').evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(FRAMBOOS);
  });

  test('Vegan binnen de categorie; Vegan + Glutenvrij samen tonen enkel producten met beide labels', async ({ page }) => {
    await page.goto('/aanbod');
    await chip(page, 'Brookies').click();
    await chip(page, 'Vegan').click();
    await expect(chip(page, 'Vegan')).toHaveAttribute('aria-pressed', 'true');
    expect(await zichtbareSlugs(page)).toEqual(slugs(producten.filter((p) => p.categorie === 'brookies' && heeft(p, 'vegan'))));

    await chip(page, 'Alles').click();
    expect(await zichtbareSlugs(page)).toEqual(slugs(producten.filter((p) => heeft(p, 'vegan'))));
    await chip(page, 'Glutenvrij').click();
    const beide = producten.filter((p) => heeft(p, 'vegan') && heeft(p, 'glutenvrij'));
    expect(beide.length).toBeGreaterThan(0);
    expect(await zichtbareSlugs(page)).toEqual(slugs(beide));

    // Nog eens klikken zet de schakelaar uit
    await chip(page, 'Vegan').click();
    await expect(chip(page, 'Vegan')).toHaveAttribute('aria-pressed', 'false');
    expect(await zichtbareSlugs(page)).toEqual(slugs(producten.filter((p) => heeft(p, 'glutenvrij'))));
  });

  test('geen resultaten: melding met knop "Toon alles" die alle filters reset', async ({ page }) => {
    await page.goto('/aanbod');
    await chip(page, 'Brookies').click();
    await chip(page, 'Glutenvrij').click();
    expect(await zichtbareSlugs(page)).toEqual([]);
    const leeg = page.locator('[data-filter-leeg]');
    await expect(leeg).toBeVisible();
    await expect(leeg).toContainText('Geen desserts gevonden met deze filters.');
    await leeg.getByRole('button', { name: 'Toon alles' }).click();
    await expect(leeg).toBeHidden();
    expect(await zichtbareSlugs(page)).toEqual(slugs(producten));
    await expect(chip(page, 'Alles')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(page, 'Glutenvrij')).toHaveAttribute('aria-pressed', 'false');
    await expect(page).toHaveURL(/\/aanbod\/?$/);
  });

  test('aantal zichtbare resultaten in een aria-live="polite"-gebied', async ({ page }) => {
    await page.goto('/aanbod');
    const live = balk(page).locator('[aria-live="polite"]');
    await expect(live).toHaveText(`${producten.length} desserts`);
    await chip(page, 'Cakes').click();
    const n = producten.filter((p) => p.categorie === 'cakes').length;
    await expect(live).toHaveText(`${n} ${n === 1 ? 'dessert' : 'desserts'}`);
    await chip(page, 'Vegan').click();
    await expect(live).toHaveText('0 desserts');
  });

  test('filters staan in de URL en een rechtstreekse URL zet dezelfde filters aan', async ({ page }) => {
    await page.goto('/aanbod');
    await chip(page, 'Brookies').click();
    await chip(page, 'Vegan').click();
    await expect(page).toHaveURL(/\/aanbod\/?\?categorie=brookies&vegan=1$/);

    await page.goto('/aanbod?categorie=overige&vegan=1&glutenvrij=1');
    await expect(chip(page, 'Overige')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(page, 'Vegan')).toHaveAttribute('aria-pressed', 'true');
    await expect(chip(page, 'Glutenvrij')).toHaveAttribute('aria-pressed', 'true');
    expect(await zichtbareSlugs(page)).toEqual(
      slugs(producten.filter((p) => p.categorie === 'overige' && heeft(p, 'vegan') && heeft(p, 'glutenvrij'))),
    );

    // Onbekende categorie → Alles
    await page.goto('/aanbod?categorie=koekjes');
    await expect(chip(page, 'Alles')).toHaveAttribute('aria-pressed', 'true');
  });

  test('zonder JavaScript zijn alle producten zichtbaar (filterbalk verborgen)', async ({ browser }, testInfo) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: testInfo.project.use.viewport });
    const page = await ctx.newPage();
    await page.goto('/aanbod?categorie=brookies');
    await expect(page.locator('[data-filterbalk]')).toBeHidden();
    await expect(page.locator('[data-aanbod-raster] article.productkaart:visible')).toHaveCount(producten.length);
    await ctx.close();
  });

  test('de filterbalk blijft plakken onder de header tijdens het scrollen', async ({ page }) => {
    await page.goto('/aanbod');
    await page.evaluate(() => window.scrollTo(0, 1500));
    await expect
      .poll(async () => {
        const headerOnder = await page.locator('header.site-header').evaluate((el) => el.getBoundingClientRect().bottom);
        const b = await balk(page).evaluate((el) => el.getBoundingClientRect().top);
        return Math.abs(b - headerOnder) <= 1;
      })
      .toBe(true);
    await expect(balk(page)).toHaveCSS('position', 'sticky');
    // Klikken op een chip werkt ook in de plakkende toestand
    await chip(page, 'Cakes').click();
    await expect(chip(page, 'Cakes')).toHaveAttribute('aria-pressed', 'true');
  });

  test('375px: chipbalk horizontaal scrollbaar zonder paginascroll; chips minstens 44px hoog', async ({ page }, testInfo) => {
    await page.goto('/aanbod');
    for (const c of await balk(page).locator('.filterchip').all()) {
      expect((await box(c)).height).toBeGreaterThanOrEqual(44);
    }
    if (testInfo.project.name === 'mobiel') {
      const rij = balk(page).locator('[data-filterbalk-chips]');
      await expect(rij).toHaveCSS('overflow-x', 'auto');
      const { scrollWidth, clientWidth } = await rij.evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
      expect(scrollWidth).toBeGreaterThan(clientWidth);
      await rij.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
      await expect(chip(page, 'Glutenvrij')).toBeInViewport();
    }
    const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overloop).toBeLessThanOrEqual(0);
  });
});
