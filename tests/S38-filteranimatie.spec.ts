import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parse } from 'yaml';
import { easingGetallen, neemAnimatiesOp, opgenomenAnimaties, wachtOpReveal } from './hulp/beweging';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const producten = parse(readFileSync(path.join(root, 'src/data/producten.yaml'), 'utf8')) as { slug: string; categorie: string }[];
const fotos = parse(readFileSync(path.join(root, 'src/data/galerij.yaml'), 'utf8')) as { gelegenheid: string }[];

const balk = (page: Page) => page.locator('[data-filterbalk]');
const chip = (page: Page, naam: string) => balk(page).getByRole('button', { name: naam, exact: true });
const live = (page: Page) => balk(page).locator('[aria-live="polite"]');
const pill = (page: Page) => balk(page).locator('[data-filter-pill]');
const zichtbareSlugs = (page: Page) =>
  page.locator('[data-aanbod-item]:not([hidden]) article.productkaart').evaluateAll((els) => els.map((e) => e.id).sort());
const IN_UIT = [0.65, 0, 0.35, 1];

test.describe('S38 – Filteranimatie', () => {
  test.beforeEach(async ({ page }) => {
    await neemAnimatiesOp(page);
  });

  for (const [pad, keuze] of [
    ['/aanbod', 'Cakes'],
    ['/galerij', 'Huwelijk'],
  ] as const) {
    test(`${pad}: verdwijnende items faden uit met scale(0.95) (200ms ease-in), blijvende schuiven (400ms ease-in-out)`, async ({ page }) => {
      await page.goto(pad);
      await wachtOpReveal(page);
      await chip(page, keuze).click();
      const anims = await opgenomenAnimaties(page);
      const uit = anims.filter((a) => a.doel.includes('data-filter-kopie'));
      expect(uit.length).toBeGreaterThan(0);
      for (const a of uit) {
        expect(a.duur).toBe(200);
        expect(easingGetallen(a.easing)).toEqual([0.4, 0, 1, 1]);
        expect(a.keyframes.at(-1)).toMatchObject({ opacity: 0, transform: 'scale(0.95)' });
      }
      const schuif = anims.filter((a) => String(a.keyframes[0]?.transform ?? '').startsWith('translate('));
      expect(schuif.length).toBeGreaterThan(0);
      for (const a of schuif) {
        expect(a.duur).toBe(400);
        expect(easingGetallen(a.easing)).toEqual(IN_UIT);
        expect(a.keyframes.at(-1)?.transform).toBe('translate(0, 0)');
      }
      // Na de animatie zijn de kopieën weg.
      await page.waitForTimeout(450);
      await expect(page.locator('[data-filter-kopie]')).toHaveCount(0);
    });
  }

  test('items die terugkomen faden in op hun plek', async ({ page }) => {
    await page.goto('/aanbod');
    await wachtOpReveal(page);
    await chip(page, 'Cakes').click();
    await page.waitForTimeout(500);
    await chip(page, 'Alles').click();
    const terug = (await opgenomenAnimaties(page)).filter(
      (a) => a.doel.includes('data-aanbod-item') && a.keyframes[0]?.opacity === 0 && a.keyframes.at(-1)?.opacity === 1,
    );
    expect(terug.length).toBe(producten.filter((p) => p.categorie !== 'cakes').length);
    for (const a of terug) expect(Object.keys(a.keyframes[0])).not.toContain('transform');
  });

  test('een framboos pill schuift vloeiend naar de gekozen chip (clip-path, 350ms ease-in-out)', async ({ page }) => {
    await page.goto('/aanbod');
    await chip(page, 'Brookies').click();
    const p = pill(page);
    await expect(p).toHaveCount(1);
    const stijl = await p.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { kleur: cs.backgroundColor, prop: cs.transitionProperty, duur: cs.transitionDuration, easing: cs.transitionTimingFunction, opacity: cs.opacity, clip: el.style.clipPath };
    });
    expect(stijl.kleur).toBe('rgb(158, 74, 90)');
    expect(stijl.prop).toContain('clip-path');
    expect(stijl.duur).toContain('0.35s');
    expect(easingGetallen(stijl.easing)).toEqual(IN_UIT);
    expect(stijl.opacity).toBe('1');
    // Eindpunt van de pill = de plek van de gekozen chip in de groep.
    const doel = await chip(page, 'Brookies').evaluate((c: HTMLElement) => {
      const g = c.parentElement!;
      return [c.offsetTop, g.clientWidth - (c.offsetLeft + c.offsetWidth), g.clientHeight - (c.offsetTop + c.offsetHeight), c.offsetLeft];
    });
    expect(stijl.clip).toBe(`inset(${doel[0]}px ${doel[1]}px ${doel[2]}px ${doel[3]}px round 999px)`);
    // Tijdens het schuiven is de chip zelf transparant; daarna weer gevuld.
    await expect(balk(page).locator('.is-schuiven')).toHaveCount(1);
    await page.waitForTimeout(700);
    await expect(balk(page).locator('.is-schuiven')).toHaveCount(0);
    await expect(chip(page, 'Brookies')).toHaveCSS('background-color', 'rgb(158, 74, 90)');
  });

  test('resultaat = S18/S19; 5 snelle klikken eindigen in de juiste staat met de juiste aria-live-melding', async ({ page }) => {
    await page.goto('/aanbod');
    for (const naam of ['Cakes', 'Brookies', 'Taarten', 'Cupcakes', 'Brookies']) await chip(page, naam).click({ delay: 0 });
    const verwacht = producten.filter((p) => p.categorie === 'brookies').map((p) => p.slug).sort();
    expect(await zichtbareSlugs(page)).toEqual(verwacht);
    await expect(live(page)).toHaveText(`${verwacht.length} ${verwacht.length === 1 ? 'dessert' : 'desserts'}`);
    await page.waitForTimeout(700);
    expect(await zichtbareSlugs(page)).toEqual(verwacht);
    await expect(page.locator('[data-filter-kopie]')).toHaveCount(0);
    // Geen achtergebleven transformaties of doorzichtigheid op (al getoonde) kaarten.
    const rest = await page.locator('[data-aanbod-item][data-zichtbaar]:not([hidden])').evaluateAll((els) =>
      els.map((e) => [getComputedStyle(e).transform, getComputedStyle(e).opacity].join('|')),
    );
    for (const r of rest) expect(r).toBe('none|1');

    await page.goto('/galerij');
    for (const naam of ['Huwelijk', 'Alles', 'Huwelijk', 'Alles', 'Huwelijk']) await chip(page, naam).click({ delay: 0 });
    const n = fotos.filter((f) => f.gelegenheid === 'huwelijk').length;
    await expect(page.locator('[data-galerij-item]:not([hidden])')).toHaveCount(n);
    await expect(live(page)).toHaveText(`${n} foto's`);
  });

  test('prefers-reduced-motion: items wisselen meteen zonder schuiven', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/aanbod');
    await chip(page, 'Cakes').click();
    expect(await zichtbareSlugs(page)).toEqual(producten.filter((p) => p.categorie === 'cakes').map((p) => p.slug).sort());
    expect(await opgenomenAnimaties(page)).toEqual([]);
    await expect(page.locator('[data-filter-kopie]')).toHaveCount(0);
    await expect(balk(page).locator('.is-schuiven')).toHaveCount(0);
  });

  test('375px: de pill volgt in de scrollbare chipbalk en de gekozen chip scrolt in beeld', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobiel', 'scrollbare chipbalk op mobiel');
    await page.goto('/aanbod');
    const chips = balk(page).locator('[data-filterbalk-chips]');
    const scrolt = await chips.evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(scrolt).toBe(true);
    // Een chip die (deels) rechts buiten beeld staat.
    const laatste = chip(page, 'Glutenvrij');
    await laatste.click();
    await page.waitForTimeout(600);
    const b = (await chips.boundingBox())!;
    const c = (await laatste.boundingBox())!;
    expect(c.x).toBeGreaterThanOrEqual(b.x - 1);
    expect(c.x + c.width).toBeLessThanOrEqual(b.x + b.width + 1);
    expect(await chips.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);

    // Pill in de categoriegroep volgt ook na scrollen.
    await chip(page, 'Overige').click();
    await page.waitForTimeout(100);
    const pillBox = await pill(page).first().evaluate((el) => {
      const r = el.getBoundingClientRect();
      const m = /inset\(([\d.]+)px ([\d.]+)px ([\d.]+)px ([\d.]+)px/.exec(el.style.clipPath)!;
      return { links: r.left + Number(m[4]), rechts: r.right - Number(m[2]) };
    });
    const overige = (await chip(page, 'Overige').boundingBox())!;
    expect(Math.abs(pillBox.links - overige.x)).toBeLessThan(2);
    expect(Math.abs(pillBox.rechts - (overige.x + overige.width))).toBeLessThan(2);
    await page.waitForTimeout(600);
    const o = (await chip(page, 'Overige').boundingBox())!;
    expect(o.x).toBeGreaterThanOrEqual(b.x - 1);
    expect(o.x + o.width).toBeLessThanOrEqual(b.x + b.width + 1);
    await testInfo.attach('chipbalk', { body: await balk(page).screenshot(), contentType: 'image/png' });
  });
});
