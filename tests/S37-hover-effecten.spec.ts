import { test, expect, type Page, type Locator } from '@playwright/test';
import { verschuiving, wachtOpAnimaties, wachtOpReveal } from './hulp/beweging';
import { STANDAARD_MANDJE, zetMandje } from './hulp/mandje';

const FRAMBOOS = 'rgb(158, 74, 90)';
const CREME = 'rgb(251, 244, 241)';
const POEDER = 'rgb(243, 225, 218)';

const css = (l: Locator, eig: string, pseudo?: string) =>
  l.evaluate((el, [e, p]) => getComputedStyle(el, p || null).getPropertyValue(e as string), [eig, pseudo ?? ''] as const);

/** Duur per eigenschap uit transition-property / transition-duration. */
async function overgang(l: Locator, pseudo?: string) {
  const [props, duren] = await l.evaluate(
    (el, p) => [getComputedStyle(el, p || null).transitionProperty, getComputedStyle(el, p || null).transitionDuration],
    pseudo ?? '',
  );
  const d = duren.split(',').map((s) => s.trim());
  return Object.fromEntries(props.split(',').map((p, i) => [p.trim(), d[i % d.length]]));
}

/** Een token als berekende waarde (bv. --sh-2 als box-shadow). */
function tokenAls(page: Page, token: string, eig: string) {
  return page.evaluate(
    ([t, e]) => {
      const d = document.createElement('div');
      d.style.setProperty(e, `var(${t})`);
      document.body.append(d);
      const w = getComputedStyle(d).getPropertyValue(e);
      d.remove();
      return w;
    },
    [token, eig] as const,
  );
}

const desktop = (naam: string) => naam === 'desktop';
const kaart = (page: Page) => page.locator('article#framboos-pistache-cake');

test.describe('S37 – Hover-effecten', () => {
  test('productkaart: lift −6px + --sh-2 (350ms), foto scale(1.06) (600ms) binnen de hoeken, strikje fadet in', async ({ page }, testInfo) => {
    test.skip(!desktop(testInfo.project.name), 'hover met muis');
    await page.goto('/aanbod');
    await wachtOpReveal(page);
    const k = kaart(page);
    const foto = k.locator('.productkaart__foto');
    const strik = k.locator('.productkaart__strik');
    expect(await css(strik, 'opacity')).toBe('0');
    const sh1 = await tokenAls(page, '--sh-1', 'box-shadow');
    expect(await css(k, 'box-shadow')).toBe(sh1);
    const t = await overgang(k);
    expect(t.transform).toBe('0.35s');
    expect(await overgang(foto.locator('img'))).toMatchObject({ transform: '0.6s' });

    await k.locator('.productkaart__naam').hover();
    await page.waitForTimeout(50);
    await wachtOpAnimaties(page);
    await page.waitForTimeout(650);
    expect(verschuiving(await css(k, 'transform')).y).toBe(-6);
    expect(await css(k, 'box-shadow')).toBe(await tokenAls(page, '--sh-2', 'box-shadow'));
    expect(await css(foto.locator('img'), 'transform')).toMatch(/^matrix\(1\.06, 0, 0, 1\.06/);
    expect(await css(foto, 'overflow')).toBe('hidden');
    expect(await css(foto, 'border-top-left-radius')).not.toBe('0px');
    expect(await css(strik, 'opacity')).toBe('1');
    const s = (await strik.boundingBox())!;
    const f = (await foto.boundingBox())!;
    expect(s.x + s.width).toBeGreaterThan(f.x + f.width - 60);
    expect(s.y).toBeLessThan(f.y + 60);
  });

  test('primaire knop: hover lift −2px + --sh-2 (200ms); :active scale(0.97)', async ({ page }, testInfo) => {
    test.skip(!desktop(testInfo.project.name), 'hover met muis');
    await page.goto('/');
    await page.waitForTimeout(1500); // hero-intro klaar
    const knop = page.locator('.hero__knoppen .knop--primair');
    expect((await overgang(knop)).transform).toBe('0.2s');
    await knop.hover();
    await page.waitForTimeout(300);
    expect(verschuiving(await css(knop, 'transform')).y).toBe(-2);
    expect(await css(knop, 'box-shadow')).toBe(await tokenAls(page, '--sh-2', 'box-shadow'));
    await page.mouse.down();
    await page.waitForTimeout(250);
    expect(await css(knop, 'transform')).toMatch(/^matrix\(0\.97, 0, 0, 0\.97/);
    await page.mouse.move(5, 5);
    await page.mouse.up();
  });

  test('secundaire knop: framboos vult van links naar rechts (scaleX, 300ms), tekst wordt crème en blijft leesbaar', async ({ page }, testInfo) => {
    test.skip(!desktop(testInfo.project.name), 'hover met muis');
    await page.goto('/');
    await page.waitForTimeout(1500);
    const knop = page.locator('.hero__knoppen .knop--secundair');
    expect(await css(knop, 'transform', '::before')).toMatch(/^matrix\(0, 0, 0, 1/);
    expect(await css(knop, 'transform-origin', '::before')).toMatch(/^0px /);
    expect(await css(knop, 'background-color', '::before')).toBe(FRAMBOOS);
    expect((await overgang(knop, '::before')).transform).toBe('0.3s');
    await knop.hover();
    await page.waitForTimeout(400);
    expect(await css(knop, 'transform', '::before')).toMatch(/^matrix\(1, 0, 0, 1/);
    expect(await css(knop, 'color')).toBe(CREME);
    // De fill ligt achter de tekst (z-index −1 in een eigen stapel).
    expect(await css(knop, 'isolation')).toBe('isolate');
    expect(await css(knop, 'z-index', '::before')).toBe('-1');
  });

  test('pijltjes in knoppen schuiven 4px naar rechts bij hover', async ({ page }, testInfo) => {
    test.skip(!desktop(testInfo.project.name), 'hover met muis');
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/winkelmandje');
    const knop = page.locator('.mandje__verder');
    const pijl = knop.locator('.icoon--pijl-rechts');
    expect(verschuiving(await css(pijl, 'transform')).x).toBe(0);
    await knop.hover();
    await page.waitForTimeout(300);
    expect(verschuiving(await css(pijl, 'transform')).x).toBe(4);
  });

  test('menu-item: onderlijn groeit vanuit het midden (scaleX, 250ms); tekstlink: dikkere onderlijn in framboos (200ms)', async ({ page }, testInfo) => {
    test.skip(!desktop(testInfo.project.name), 'hoofdmenu en hover met muis');
    await page.goto('/');
    const link = page.getByRole('navigation', { name: 'Hoofdmenu' }).getByRole('link', { name: 'Galerij', exact: true });
    expect(await css(link, 'transform', '::after')).toMatch(/^matrix\(0, 0, 0, 1/);
    expect(await css(link, 'transform-origin', '::after')).toMatch(/^50%|px 50%|^\d+(\.\d+)?px /);
    const origin = (await css(link, 'transform-origin', '::after')).split(' ')[0];
    const breedte = await link.evaluate((el) => getComputedStyle(el, '::after').width);
    expect(parseFloat(origin)).toBeCloseTo(parseFloat(breedte) / 2, 0);
    expect((await overgang(link, '::after')).transform).toBe('0.25s');
    await link.hover();
    await page.waitForTimeout(350);
    expect(await css(link, 'transform', '::after')).toMatch(/^matrix\(1, 0, 0, 1/);

    await page.goto('/aanbod');
    const tekstlink = page.locator('main .tekstlink').filter({ visible: true }).first();
    await tekstlink.scrollIntoViewIfNeeded();
    expect(await css(tekstlink, 'text-decoration-thickness')).toBe('1px');
    expect((await overgang(tekstlink)).color).toBe('0.2s');
    await tekstlink.hover();
    await page.waitForTimeout(300);
    expect(await css(tekstlink, 'text-decoration-thickness')).toBe('2px');
    expect(await css(tekstlink, 'color')).toMatch(/^rgb\((1[0-5]\d|\d\d), /);
  });

  test('filterchips: poederroze achtergrond bij hover (200ms)', async ({ page }, testInfo) => {
    test.skip(!desktop(testInfo.project.name), 'hover met muis');
    await page.goto('/aanbod');
    const chip = page.locator('[data-filterbalk]').getByRole('button', { name: 'Cakes', exact: true });
    expect((await overgang(chip))['background-color']).toBe('0.2s');
    await chip.hover();
    await page.waitForTimeout(300);
    expect(await css(chip, 'background-color')).toBe(POEDER);
  });

  test('adresvelden op Bestellen schuiven zacht open en dicht (grid-template-rows, 300ms)', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/bestellen');
    const klap = page.locator('[data-adres-klap]');
    expect((await overgang(klap))['grid-template-rows']).toBe('0.3s');
    await expect(page.locator('[data-adres]')).toBeHidden();
    await page.getByLabel('Leveren', { exact: false }).first().check({ force: true });
    await expect(klap).toHaveClass(/is-open/);
    await page.waitForTimeout(60);
    const halverwege = (await klap.boundingBox())!.height;
    await page.waitForTimeout(400);
    const open = (await klap.boundingBox())!.height;
    expect(halverwege).toBeLessThan(open);
    await expect(page.locator('[data-adres]')).toBeVisible();
    await page.getByLabel('Afhalen', { exact: false }).first().check({ force: true });
    await expect(klap).not.toHaveClass(/is-open/);
    await expect(page.locator('[data-adres]')).toBeHidden();
  });

  test('dezelfde effecten bij toetsenbordfocus (:focus-visible) naast de focus-outline', async ({ page }, testInfo) => {
    test.skip(!desktop(testInfo.project.name), 'hover-effecten gelden op desktop');
    await page.goto('/aanbod');
    await wachtOpReveal(page);
    const link = kaart(page).locator('.productkaart__naam a');
    await link.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await page.waitForTimeout(450);
    expect(verschuiving(await css(kaart(page), 'transform')).y).toBe(-6);
    expect(await css(link, 'outline-style')).not.toBe('none');

    await page.goto('/');
    await page.waitForTimeout(1500);
    const knop = page.locator('.hero__knoppen .knop--secundair');
    await knop.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(knop).toBeFocused();
    await page.waitForTimeout(400);
    expect(await css(knop, 'transform', '::before')).toMatch(/^matrix\(1, 0, 0, 1/);
    expect(await css(knop, 'outline-style')).not.toBe('none');
  });

  test('touch (hover: none): geen hover-lift, wel een korte scale(0.98) bij tikken', async ({ page }, testInfo) => {
    test.skip(desktop(testInfo.project.name), 'touch-emulatie op mobiel');
    await page.goto('/aanbod');
    await wachtOpReveal(page);
    expect(await page.evaluate(() => matchMedia('(hover: none)').matches)).toBe(true);
    const k = kaart(page);
    await k.locator('.productkaart__naam').hover();
    await page.waitForTimeout(450);
    expect(verschuiving(await css(k, 'transform')).y).toBe(0);
    // Vinger op de kaart (zonder los te laten): :active
    const b = (await k.locator('.productkaart__tekst, .productkaart__naam').first().boundingBox())!;
    // (Chromium zet :active niet bij een losse CDP-touchStart; een ingedrukte
    // aanwijzer zonder loslaten geeft dezelfde :active-staat.)
    await page.mouse.move(b.x + 10, b.y + 5);
    await page.mouse.down();
    await page.waitForTimeout(200);
    const tijdens = await css(k, 'transform');
    const duurTijdens = (await overgang(k)).transform;
    await page.mouse.move(2, 2);
    await page.mouse.up();
    expect(tijdens).toMatch(/^matrix\(0\.98, 0, 0, 0\.98/);
    expect(duurTijdens).toBe('0.12s');
  });

  test('enkel transform, opacity, kleuren (en schaduw/grid-rijen) worden geanimeerd', async ({ page }) => {
    await page.goto('/aanbod');
    const toegestaan = /^(transform|opacity|color|background-color|border-color|box-shadow|text-decoration-color|text-decoration-thickness|clip-path|grid-template-rows|all)$/;
    const sels = ['article.productkaart', '.productkaart__foto img', '.productkaart__strik', '.knop', '.filterchip', '.tekstlink'];
    for (const sel of sels) {
      const l = page.locator(sel).first();
      if (!(await l.count())) continue;
      const props = Object.keys(await overgang(l));
      for (const p of props) expect(p, `${sel}: ${p}`).toMatch(toegestaan);
      expect(props, sel).not.toContain('all');
    }
  });

  test('visuele controle: hover op 1280px en tik op 375px', async ({ page }, testInfo) => {
    await page.goto('/aanbod');
    await wachtOpReveal(page);
    const k = kaart(page);
    if (desktop(testInfo.project.name)) await k.locator('.productkaart__naam').hover();
    else await k.locator('.productkaart__naam').tap();
    await page.waitForTimeout(650);
    await testInfo.attach('kaart-hover', { body: await k.screenshot(), contentType: 'image/png' });
  });
});
