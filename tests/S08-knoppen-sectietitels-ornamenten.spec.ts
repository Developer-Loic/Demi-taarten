import { test, expect, type Page, type Locator } from '@playwright/test';

const FRAMBOOS = 'rgb(158, 74, 90)';
const FRAMBOOS_DIEP = 'rgb(132, 60, 75)';
const CREME = 'rgb(251, 244, 241)';
const GROEN = 'rgb(31, 61, 54)';
const NUDE = 'rgb(232, 207, 196)';
const CACAO = 'rgb(110, 90, 84)';
const LICHTROZE = 'rgb(227, 169, 176)';
const KARAMEL = 'rgb(200, 149, 126)';
const POEDER = 'rgb(243, 225, 218)';
const TRANSPARANT = 'rgba(0, 0, 0, 0)';

const css = (el: Locator, ...props: string[]) =>
  el.evaluate(
    (node, props) => {
      const c = getComputedStyle(node);
      return Object.fromEntries(props.map((p) => [p, c.getPropertyValue(p)]));
    },
    props,
  );

/** Geeft het element toetsenbordfocus (zodat :focus-visible geldt). */
async function toetsenbordFocus(page: Page, el: Locator) {
  await el.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(el).toBeFocused();
}

test.describe('S08 – knoppen, sectietitels en ornamenten', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/stijlgids');
  });

  test('knop-varianten als <a> en <button>: primair, secundair, donker, donker-omgekeerd', async ({ page }) => {
    const varianten = [
      { id: 'knop-primair', tag: 'A', bg: FRAMBOOS, kleur: CREME, rand: FRAMBOOS },
      { id: 'knop-secundair', tag: 'BUTTON', bg: TRANSPARANT, kleur: FRAMBOOS, rand: FRAMBOOS },
      { id: 'knop-donker', tag: 'BUTTON', bg: GROEN, kleur: CREME },
      { id: 'knop-omgekeerd', tag: 'A', bg: CREME, kleur: GROEN },
    ];
    for (const v of varianten) {
      const knop = page.getByTestId(v.id);
      expect(await knop.evaluate((el) => el.tagName), v.id).toBe(v.tag);
      const s = await css(
        knop,
        'background-color', 'color', 'border-top-color', 'border-top-width', 'border-top-left-radius',
        'font-family', 'font-weight', 'font-size', 'text-transform', 'padding-top', 'padding-left', 'min-height',
      );
      expect(s['background-color'], v.id).toBe(v.bg);
      expect(s['color'], v.id).toBe(v.kleur);
      if (v.rand) {
        expect(s['border-top-color'], v.id).toBe(v.rand);
        // Chromium rondt randen af op hele schermpixels (1.5px → 1px bij DPR 1).
        expect(['1px', '1.5px'], v.id).toContain(s['border-top-width']);
      }
      expect(s['font-family'], v.id).toMatch(/^"?Jost/);
      expect(s['font-weight'], v.id).toBe('500');
      expect(s['font-size'], v.id).toBe('14px');
      expect(s['text-transform'], v.id).toBe('uppercase');
      expect(s['padding-top'], v.id).toBe('14px');
      expect(s['padding-left'], v.id).toBe('28px');
      expect(s['min-height'], v.id).toBe('48px');
      // Pilvormig: radius ≥ halve hoogte.
      const box = (await knop.boundingBox())!;
      expect(parseFloat(s['border-top-left-radius'])).toBeGreaterThanOrEqual(box.height / 2);
    }
  });

  test('de rand van knoppen is in de stylesheet 1.5px', async ({ page }) => {
    const randen = await page.evaluate(() => {
      const gevonden: string[] = [];
      for (const blad of [...document.styleSheets]) {
        let regels: CSSRuleList;
        try {
          regels = blad.cssRules;
        } catch {
          continue;
        }
        for (const r of [...regels]) {
          if (r instanceof CSSStyleRule && r.selectorText === '.knop') gevonden.push(r.style.borderTopWidth);
        }
      }
      return gevonden;
    });
    expect(randen).toContain('1.5px');
  });

  test('hover op een primaire knop maakt de achtergrond #843C4B', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobiel', 'hover met de muis');
    const knop = page.getByTestId('knop-primair');
    await knop.hover();
    await expect.poll(() => knop.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(FRAMBOOS_DIEP);
  });

  test('focus via toetsenbord: outline 2px framboos, offset 3px; op groen lichtroze', async ({ page }) => {
    for (const [id, kleur] of [
      ['knop-primair', FRAMBOOS],
      ['knop-secundair', FRAMBOOS],
      ['knop-omgekeerd', LICHTROZE],
      ['knop-primair-groen', LICHTROZE],
    ] as const) {
      const knop = page.getByTestId(id);
      await toetsenbordFocus(page, knop);
      const s = await css(knop, 'outline-style', 'outline-width', 'outline-color', 'outline-offset');
      expect(s['outline-style'], id).toBe('solid');
      expect(s['outline-width'], id).toBe('2px');
      expect(s['outline-color'], id).toBe(kleur);
      expect(s['outline-offset'], id).toBe('3px');
    }
  });

  test('uitgeschakelde knop en link: nude achtergrond, cacao tekst, reageren niet op klikken', async ({ page }) => {
    const knop = page.getByTestId('knop-uit');
    const link = page.getByTestId('link-uit');
    await expect(knop).toBeDisabled();
    await expect(link).toHaveAttribute('aria-disabled', 'true');
    await expect(link).not.toHaveAttribute('href', /.*/);

    for (const el of [knop, link]) {
      const s = await css(el, 'background-color', 'color');
      expect(s['background-color']).toBe(NUDE);
      expect(s['color']).toBe(CACAO);
    }

    // Klikken (met de muis op de knop) doet niets.
    await knop.evaluate((el) => {
      (window as any).__kliks = 0;
      el.addEventListener('click', () => ((window as any).__kliks += 1));
      el.closest('section')!.addEventListener('click', (e) => {
        if (e.target === el) (window as any).__kliks += 1;
      });
    });
    const box = (await knop.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    expect(await page.evaluate(() => (window as any).__kliks)).toBe(0);

    const url = page.url();
    const lbox = (await link.boundingBox())!;
    await page.mouse.click(lbox.x + lbox.width / 2, lbox.y + lbox.height / 2);
    await page.waitForTimeout(200);
    expect(page.url()).toBe(url);
  });

  test('tekstlink: framboos, onderlijnd 1px, offset 4px; icoonknop: cirkel 44×44, hover poederroze', async ({
    page,
  }, testInfo) => {
    const link = page.getByTestId('tekstlink');
    const s = await css(link, 'color', 'text-decoration-line', 'text-decoration-thickness', 'text-underline-offset');
    expect(s['color']).toBe(FRAMBOOS);
    expect(s['text-decoration-line']).toBe('underline');
    expect(s['text-decoration-thickness']).toBe('1px');
    expect(s['text-underline-offset']).toBe('4px');

    const ik = page.getByTestId('icoonknop');
    const box = (await ik.boundingBox())!;
    expect(box.width).toBe(44);
    expect(box.height).toBe(44);
    expect((await css(ik, 'border-top-left-radius'))['border-top-left-radius']).toBe('50%');
    await expect(ik).toHaveAccessibleName(/Sluiten/);
    if (testInfo.project.name === 'desktop') {
      await ik.hover();
      await expect.poll(() => ik.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(POEDER);
    }
  });

  test('sectietitel: eyebrow → titel (Cormorant, h2 standaard, niveau instelbaar) met script-accent → ornament', async ({
    page,
  }) => {
    const midden = page.getByTestId('sectietitel-midden').locator('[data-sectietitel]');
    const kinderen = await midden.evaluate((el) =>
      [...el.children].map((c) => ({ tag: c.tagName, klasse: c.className, ornament: c.getAttribute('data-ornament') })),
    );
    expect(kinderen.map((k) => k.tag)).toEqual(['P', 'H2', 'DIV']);
    expect(kinderen[0].klasse).toContain('eyebrow');
    expect(kinderen[2].ornament).toBe('strik');

    const eyebrow = midden.locator('.eyebrow');
    const e = await css(eyebrow, 'color', 'text-transform');
    expect(e['color']).toBe(FRAMBOOS);
    expect(e['text-transform']).toBe('uppercase');

    const titel = midden.getByRole('heading', { level: 2, name: 'Uit het aanbod' });
    await expect(titel).toBeVisible();
    expect((await css(titel, 'font-family'))['font-family']).toMatch(/^"?Cormorant Garamond/);
    const accent = titel.locator('.script');
    await expect(accent).toHaveText('aanbod');
    expect((await css(accent, 'font-family'))['font-family']).toMatch(/^"?Parisienne/);
    await expect(titel.locator('.script')).toHaveCount(1);

    // Niveau instelbaar + karamel lijntje bij links uitgelijnde titel.
    const links = page.getByTestId('sectietitel-links');
    await expect(links.getByRole('heading', { level: 3, name: 'Gebakken met liefde' })).toBeVisible();
    await expect(links.locator('[data-ornament="lijn"]')).toHaveAttribute('aria-hidden', 'true');

    // Titel zonder accentwoord.
    const zonder = page.getByTestId('sectietitel-karamel').getByRole('heading', { level: 3 });
    await expect(zonder).toHaveText('Hoe werkt bestellen?');
    await expect(zonder.locator('.script')).toHaveCount(0);
  });

  test('strikje-scheider (lijn 80px nude – strik 28px lichtroze/karamel – lijn) en karamel lijntje 48×2, aria-hidden', async ({
    page,
  }) => {
    const ornamenten = page.getByTestId('sg-ornamenten');
    const strikken = ornamenten.locator('[data-ornament="strik"]');
    await expect(strikken).toHaveCount(2);
    for (const [i, kleur] of [[0, LICHTROZE], [1, KARAMEL]] as const) {
      const strik = strikken.nth(i);
      await expect(strik).toHaveAttribute('aria-hidden', 'true');
      const delen = await strik.evaluate((el) =>
        [...el.children].map((c) => {
          const r = c.getBoundingClientRect();
          const s = getComputedStyle(c);
          return { tag: c.tagName.toLowerCase(), b: r.width, h: r.height, bg: s.backgroundColor, kleur: s.color };
        }),
      );
      expect(delen.map((d) => d.tag)).toEqual(['span', 'svg', 'span']);
      for (const lijn of [delen[0], delen[2]]) {
        expect(lijn.b).toBe(80);
        expect(lijn.h).toBe(1);
        expect(lijn.bg).toBe(NUDE);
      }
      expect(delen[1].b).toBeCloseTo(28, 0);
      expect(delen[1].kleur).toBe(kleur);
    }

    const lijn = ornamenten.locator('[data-ornament="lijn"]');
    await expect(lijn).toHaveAttribute('aria-hidden', 'true');
    const box = (await lijn.boundingBox())!;
    expect(box.width).toBe(48);
    expect(box.height).toBe(2);
    expect((await css(lijn, 'background-color'))['background-color']).toBe(KARAMEL);
  });

  test('bloemtak: SVG in lichtroze op 40% opacity, in de hoeken van een sectie, aria-hidden', async ({ page }) => {
    const sectie = page.getByTestId('sg-ornamenten');
    const takken = sectie.locator('svg[data-ornament="bloemtak"]');
    await expect(takken).toHaveCount(2);
    const s = (await sectie.boundingBox())!;
    for (const [i, hoek] of [[0, 'linksboven'], [1, 'rechtsonder']] as const) {
      const tak = takken.nth(i);
      await expect(tak).toHaveAttribute('aria-hidden', 'true');
      const c = await css(tak, 'color', 'opacity');
      expect(c['color']).toBe(LICHTROZE);
      expect(c['opacity']).toBe('0.4');
      const b = (await tak.boundingBox())!;
      if (hoek === 'linksboven') {
        expect(Math.abs(b.x - s.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(b.y - s.y)).toBeLessThanOrEqual(1);
      } else {
        expect(Math.abs(b.x + b.width - (s.x + s.width))).toBeLessThanOrEqual(1);
        expect(Math.abs(b.y + b.height - (s.y + s.height))).toBeLessThanOrEqual(1);
      }
    }
  });

  test('alle knoppen op /stijlgids zijn leesbaar en minstens 48px hoog (375px en 1280px)', async ({ page }) => {
    const knoppen = page.locator('main .knop');
    expect(await knoppen.count()).toBeGreaterThanOrEqual(6);
    const breedte = page.viewportSize()!.width;
    for (const knop of await knoppen.all()) {
      if (!(await knop.isVisible())) continue;
      await knop.scrollIntoViewIfNeeded();
      const box = (await knop.boundingBox())!;
      const naam = (await knop.innerText()).trim() || (await knop.getAttribute('aria-label'));
      expect(box.height, `${naam}`).toBeGreaterThanOrEqual(48);
      expect(box.x, `${naam}`).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, `${naam}`).toBeLessThanOrEqual(breedte);
      // Tekst loopt niet buiten de knop.
      const overloop = await knop.evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(overloop, `${naam}`).toBeLessThanOrEqual(0);
      expect(parseFloat((await css(knop, 'font-size'))['font-size'])).toBeGreaterThanOrEqual(13);
    }
    const pagina = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(pagina).toBeLessThanOrEqual(0);
  });
});
