import { test, expect, type Page, type Locator } from '@playwright/test';
import { easingGetallen, neemAnimatiesOp, opgenomenAnimaties, verschuiving, wachtOpAnimaties } from './hulp/beweging';

const SLUG = 'framboos-pistache-cake';
const knop = (page: Page) => page.locator(`article#${SLUG} [data-allergenen-knop]`);
const paneel = (page: Page) => page.locator(`dialog#allergenen-${SLUG}`);
const isMobiel = (naam: string) => naam === 'mobiel';

const UIT = [0.22, 1, 0.36, 1];
const IN = [0.4, 0, 1, 1];
const IN_UIT = [0.65, 0, 0.35, 1];
const VEER = [0.34, 1.56, 0.64, 1];

interface Overgang {
  prop: string;
  duur: number;
  easing: string;
  van: string;
  naar: string;
  pseudo: string;
}

/** De lopende CSS-overgangen/animaties op een element (en zijn ::backdrop), met begin- en eindwaarde. */
function overgangen(l: Locator): Promise<Overgang[]> {
  return l.evaluate((el) =>
    el.getAnimations({ subtree: false }).concat(
      document.getAnimations().filter((a) => (a.effect as KeyframeEffect)?.target === el && (a.effect as KeyframeEffect).pseudoElement),
    ).filter((a, i, lijst) => lijst.indexOf(a) === i).map((a) => {
      const e = a.effect as KeyframeEffect;
      const prop = (a as CSSTransition).transitionProperty ?? (a as CSSAnimation).animationName ?? '';
      const kf = e.getKeyframes();
      const sleutel = prop === 'clip-path' ? 'clipPath' : prop === 'background-color' ? 'backgroundColor' : prop;
      return {
        prop,
        duur: Number(e.getTiming().duration),
        easing: String(e.getTiming().easing),
        van: String(kf[0]?.[sleutel] ?? ''),
        naar: String(kf.at(-1)?.[sleutel] ?? ''),
        pseudo: e.pseudoElement ?? '',
      };
    }),
  );
}

/** Een transform met % omrekenen naar px op een vlak met de maat van `ref`. */
function alsMatrix(page: Page, waarde: string, ref: Locator) {
  return ref.evaluate((el, w) => {
    const r = el.getBoundingClientRect();
    const d = document.createElement('div');
    Object.assign(d.style, { position: 'fixed', width: `${r.width}px`, height: `${r.height}px`, transform: w });
    document.body.append(d);
    const m = getComputedStyle(d).transform;
    d.remove();
    return m;
  }, waarde);
}

async function veegOmlaag(page: Page, x: number, y: number, afstand: number) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 8; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (afstand * i) / 8 }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

test.describe('S39 – Animaties voor allergenenpaneel, mobiel menu en lightbox', () => {
  test('allergenenpaneel: overlay 0 → 30% (300ms); schuift in (450ms ease-out) en terug (300ms ease-in) – desktop van rechts, mobiel van onder', async ({ page }, testInfo) => {
    await page.goto('/aanbod');
    await knop(page).click();
    const p = paneel(page);
    await expect(p).toBeVisible();
    const open = await overgangen(p);
    const schuif = open.find((o) => o.prop === 'transform' && !o.pseudo)!;
    expect(schuif, JSON.stringify(open)).toBeTruthy();
    expect(schuif.duur).toBe(450);
    expect(easingGetallen(schuif.easing)).toEqual(UIT);
    const start = verschuiving(await alsMatrix(page, schuif.van, p));
    const doos = (await p.evaluate((el) => el.getBoundingClientRect().toJSON())) as DOMRect;
    if (isMobiel(testInfo.project.name)) {
      expect(start.x).toBe(0);
      expect(start.y).toBeCloseTo(doos.height, 0);
    } else {
      expect(start.y).toBe(0);
      expect(start.x).toBeCloseTo(doos.width, 0);
    }
    const achtergrond = open.find((o) => o.pseudo === '::backdrop' && o.prop === 'background-color');
    expect(achtergrond?.duur).toBe(300);
    await wachtOpAnimaties(page);
    expect(await p.evaluate((el) => getComputedStyle(el, '::backdrop').backgroundColor)).toMatch(/rgba\(\d+, \d+, \d+, 0\.3\)/);

    // Sluiten: terug (300ms, ease-in); de dialog blijft open tot de animatie klaar is.
    await p.getByRole('button', { name: 'Sluiten' }).click();
    const dicht = await overgangen(p);
    const terug = dicht.find((o) => o.prop === 'transform' && !o.pseudo)!;
    expect(terug.duur).toBe(300);
    expect(easingGetallen(terug.easing)).toEqual(IN);
    expect(await p.evaluate((el: HTMLDialogElement) => el.open)).toBe(true);
    await expect(p).toBeHidden();
  });

  test('mobiel: naar beneden vegen over de greep of de kop (> 80px) sluit het paneel; minder veert terug', async ({ page }, testInfo) => {
    test.skip(!isMobiel(testInfo.project.name), 'bottom sheet op mobiel');
    await page.goto('/aanbod');
    await knop(page).click();
    const p = paneel(page);
    await expect(p).toBeVisible();
    await wachtOpAnimaties(page);
    const greep = (await p.locator('.allergenenpaneel__greep').boundingBox())!;
    await veegOmlaag(page, greep.x + greep.width / 2, greep.y + 4, 40);
    await page.waitForTimeout(500);
    expect(await p.evaluate((el: HTMLDialogElement) => el.open)).toBe(true);
    expect(verschuiving(await p.evaluate((el) => getComputedStyle(el).transform)).y).toBe(0);

    await veegOmlaag(page, greep.x + greep.width / 2, greep.y + 4, 160);
    await expect(p).toBeHidden();
    await expect(knop(page)).toBeFocused();

    // Ook vanaf de kop (titel).
    await knop(page).click();
    await expect(p).toBeVisible();
    await wachtOpAnimaties(page);
    const titel = (await p.locator('.allergenenpaneel__titel').boundingBox())!;
    await veegOmlaag(page, titel.x + 20, titel.y + titel.height / 2, 160);
    await expect(p).toBeHidden();
  });

  test('mobiel: greep en × blijven bovenaan staan als de inhoud scrolt', async ({ page }, testInfo) => {
    test.skip(!isMobiel(testInfo.project.name), 'bottom sheet op mobiel');
    await page.goto('/aanbod');
    await knop(page).click();
    const p = paneel(page);
    await wachtOpAnimaties(page);
    const voor = (await p.getByRole('button', { name: 'Sluiten' }).boundingBox())!;
    await p.evaluate((el) => (el.scrollTop = el.scrollHeight));
    await page.waitForTimeout(100);
    const na = (await p.getByRole('button', { name: 'Sluiten' }).boundingBox())!;
    expect(Math.abs(na.y - voor.y)).toBeLessThan(2);
    await expect(p.getByRole('button', { name: 'Sluiten' })).toBeInViewport();
  });

  test('inhoud: titel en strikje faden in (+100ms), daarna de iconen één voor één (40ms, scale 0.8 → 1, 250ms, spring), eerst "Bevat"', async ({ page }) => {
    await page.goto('/aanbod');
    await knop(page).click();
    const p = paneel(page);
    await expect(p).toBeVisible();
    const titel = await p.locator('.allergenenpaneel__titel').evaluate((el) => {
      const a = el.getAnimations()[0] as CSSAnimation;
      return { naam: a.animationName, delay: Number(a.effect!.getTiming().delay) };
    });
    expect(titel).toEqual({ naam: 'paneel-inhoud-in', delay: 100 });
    expect(await p.locator('.allergenenpaneel__strik').evaluate((el) => (el.getAnimations()[0] as CSSAnimation)?.animationName)).toBe('paneel-inhoud-in');
    const iconen = await p.locator('.allergeen').evaluateAll((els) =>
      els.map((el) => {
        const a = el.getAnimations()[0] as CSSAnimation;
        const e = a.effect as KeyframeEffect;
        const kf = e.getKeyframes();
        return {
          naam: a.animationName,
          delay: Number(e.getTiming().delay),
          duur: Number(e.getTiming().duration),
          easing: String(kf[0].easing),
          van: String(kf[0].transform),
        };
      }),
    );
    expect(iconen.length).toBeGreaterThan(1);
    iconen.forEach((ic, i) => {
      expect(ic.naam).toBe('allergeen-in');
      expect(ic.delay).toBeCloseTo(250 + i * 40, 5);
      expect(ic.duur).toBe(250);
      expect(easingGetallen(ic.easing)).toEqual(VEER);
      expect(ic.van).toContain('scale(0.8)');
    });
    // Volgorde in de DOM = volgorde van de stagger: eerst "Bevat", dan "Bevat niet".
    const volgorde = await p.evaluate((d) => {
      const kop = (t: string) => [...d.querySelectorAll('.allergenenpaneel__kopje')].find((h) => h.textContent?.trim() === t)!;
      const eerste = d.querySelector('.allergeen')!;
      const na = (a: Node, b: Node) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return { naBevat: na(kop('Bevat'), eerste), voorBevatNiet: na(eerste, kop('Bevat niet')) };
    });
    expect(volgorde).toEqual({ naBevat: true, voorBevatNiet: true });
  });

  test('het i-icoon draait 180° bij openen en terug bij sluiten (300ms)', async ({ page }) => {
    await page.goto('/aanbod');
    const icoon = knop(page).locator('.icoon');
    expect(await icoon.evaluate((el) => getComputedStyle(el).transitionDuration)).toContain('0.3s');
    await knop(page).click();
    await expect(paneel(page)).toBeVisible();
    await wachtOpAnimaties(page);
    expect(await icoon.evaluate((el) => getComputedStyle(el).transform)).toMatch(/^matrix\(-1, (0|1\.\d+e-16|-?1\.22465e-16), /);
    await page.keyboard.press('Escape');
    await expect(paneel(page)).toBeHidden();
    await wachtOpAnimaties(page);
    expect(await icoon.evaluate((el) => getComputedStyle(el).transform)).toMatch(/^matrix\(1, 0, 0, 1|^none$/);
  });

  test('<dialog>-animatie: @starting-style + allow-discrete met klasse-fallback; sluiten wacht op de animatie', async ({ page }) => {
    await page.goto('/aanbod');
    const css = await page.evaluate(() => {
      const regels: string[] = [];
      const loop = (lijst: CSSRuleList) => {
        for (const r of [...lijst]) {
          regels.push(r.cssText.slice(0, 80));
          if ('cssRules' in r) loop((r as CSSGroupingRule).cssRules);
        }
      };
      for (const s of [...document.styleSheets]) {
        try {
          loop(s.cssRules);
        } catch {
          /* extern */
        }
      }
      return regels;
    });
    expect(css.some((r) => r.startsWith('@starting-style'))).toBe(true);
    expect(css.some((r) => r.includes('.allergenenpaneel') && r.includes('.is-start'))).toBe(true);
    expect(await paneel(page).evaluate((el) => getComputedStyle(el).transitionBehavior)).toContain('allow-discrete');
    await knop(page).click();
    await expect(paneel(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(paneel(page)).toHaveClass(/is-sluiten/);
    expect(await paneel(page).evaluate((el: HTMLDialogElement) => el.open)).toBe(true);
    await expect(paneel(page)).toBeHidden();
    await expect(paneel(page)).not.toHaveClass(/is-sluiten/);
  });

  test('mobiel menu: clip-path-cirkel vanuit de hamburger (500ms ease-in-out), links gestaffeld (60ms), hamburger → ×', async ({ page }, testInfo) => {
    test.skip(!isMobiel(testInfo.project.name), 'mobiel menu');
    await page.goto('/');
    const burger = page.getByRole('button', { name: 'Menu openen' });
    const b = (await burger.boundingBox())!;
    await burger.click();
    const menu = page.locator('dialog#mobiel-menu');
    await expect(menu).toBeVisible();
    const open = await overgangen(menu);
    const cirkel = open.find((o) => o.prop === 'clip-path')!;
    expect(cirkel, JSON.stringify(open)).toBeTruthy();
    expect(cirkel.duur).toBe(500);
    expect(easingGetallen(cirkel.easing)).toEqual(IN_UIT);
    expect(cirkel.van).toMatch(/^circle\(0(px)? at /);
    const midden = /at ([\d.]+)px ([\d.]+)px/.exec(cirkel.van)!;
    expect(Math.abs(Number(midden[1]) - (b.x + b.width / 2))).toBeLessThanOrEqual(1);
    expect(Math.abs(Number(midden[2]) - (b.y + b.height / 2))).toBeLessThanOrEqual(1);
    const vertragingen = await menu.locator('.mobiel-menu__nav li').evaluateAll((els) =>
      els.map((el) => Number((el.getAnimations()[0] as CSSAnimation).effect!.getTiming().delay)),
    );
    vertragingen.forEach((v, i) => expect(v).toBeCloseTo(150 + i * 60, 5));
    // Hamburger → ×: de buitenste lijnen draaien, de middelste verdwijnt.
    await expect(burger).toHaveAttribute('aria-expanded', 'true');
    await wachtOpAnimaties(page);
    const lijnen = await page.locator('.site-header__burger .burger__lijn').evaluateAll((els) =>
      els.map((el) => [getComputedStyle(el).transform, getComputedStyle(el).opacity]),
    );
    expect(lijnen[0][0]).not.toBe('none');
    expect(lijnen[1][1]).toBe('0');
    expect(lijnen[2][0]).not.toBe('none');
    // Sluiten met Esc: cirkel krimpt terug, daarna dicht en focus terug op de hamburger.
    await page.keyboard.press('Escape');
    await expect(menu).toHaveClass(/is-sluiten/);
    await expect(menu).toBeHidden();
    await expect(burger).toBeFocused();
  });

  test('lightbox: de foto groeit vanuit zijn tegel (450ms ease-out) en krimpt terug naar de tegel (300ms); zonder ondersteuning opent hij gewoon', async ({ page }) => {
    await neemAnimatiesOp(page);
    await page.goto('/galerij');
    const tegel = page.locator('[data-galerij-tegel]').nth(1);
    await tegel.click();
    const lb = page.locator('dialog[data-lightbox]');
    await expect(lb).toBeVisible();
    await expect.poll(async () => (await opgenomenAnimaties(page)).filter((a) => a.doel.includes('lightbox__foto')).length).toBe(1);
    const groei = (await opgenomenAnimaties(page)).find((a) => a.doel.includes('lightbox__foto'))!;
    expect(groei.duur).toBe(450);
    expect(easingGetallen(groei.easing)).toEqual(UIT);
    expect(String(groei.keyframes[0].transform)).toMatch(/^translate\(-?[\d.]+px, -?[\d.]+px\) scale\(0\.\d+\)$/);
    expect(String(groei.keyframes[0].clipPath)).toMatch(/^inset\(/);
    expect(groei.keyframes.at(-1)).toMatchObject({ transform: 'none' });
    // Het beginpunt ligt op de tegel.
    const foto = lb.locator('[data-lightbox-foto]');
    await wachtOpAnimaties(page);
    const f = (await foto.boundingBox())!;
    const t = (await tegel.locator('img').boundingBox())!;
    const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(String(groei.keyframes[0].transform))!;
    expect(Math.abs(f.x + f.width / 2 + Number(m[1]) - (t.x + t.width / 2))).toBeLessThan(2);
    expect(Math.abs(f.y + f.height / 2 + Number(m[2]) - (t.y + t.height / 2))).toBeLessThan(2);

    await lb.getByRole('button', { name: 'Sluiten' }).click();
    const krimp = (await opgenomenAnimaties(page)).filter((a) => a.doel.includes('lightbox__foto')).at(-1)!;
    expect(krimp.duur).toBe(300);
    expect(easingGetallen(krimp.easing)).toEqual(IN);
    expect(String(krimp.keyframes.at(-1)!.transform)).toMatch(/^translate\(/);
    await expect(lb).toBeHidden();
    await expect(tegel).toBeFocused();
  });

  test('lightbox zonder animatie-ondersteuning opent en sluit gewoon', async ({ page }) => {
    await page.addInitScript(() => {
      // @ts-expect-error: ondersteuning wegnemen
      Element.prototype.animate = undefined;
    });
    await page.goto('/galerij');
    await page.locator('[data-galerij-tegel]').first().click();
    const lb = page.locator('dialog[data-lightbox]');
    await expect(lb).toBeVisible();
    await expect(lb.locator('[data-lightbox-foto]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(lb).toBeHidden();
  });

  test('focusgedrag blijft: paneel → titel en terug naar de knop; lightbox → terug naar de foto', async ({ page }) => {
    await page.goto('/aanbod');
    await knop(page).click();
    await expect(paneel(page).locator('[data-paneel-titel]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(paneel(page)).toBeHidden();
    await expect(knop(page)).toBeFocused();
    await page.goto('/galerij');
    const tegel = page.locator('[data-galerij-tegel]').nth(2);
    await tegel.click();
    await expect(page.locator('dialog[data-lightbox]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[data-lightbox]')).toBeHidden();
    await expect(tegel).toBeFocused();
  });

  test('prefers-reduced-motion: paneel, menu en lightbox verschijnen met enkel een fade van 150ms', async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await neemAnimatiesOp(page);
    await page.goto('/aanbod');
    await knop(page).click();
    const p = paneel(page);
    await expect(p).toBeVisible();
    const open = (await overgangen(p)).filter((o) => !o.pseudo && o.prop !== 'display' && o.prop !== 'overlay');
    expect(open.map((o) => o.prop)).toEqual(['opacity']);
    expect(open[0].duur).toBe(150);
    expect(await p.locator('.allergeen').first().evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await page.keyboard.press('Escape');
    await expect(p).toBeHidden();

    if (isMobiel(testInfo.project.name)) {
      await page.getByRole('button', { name: 'Menu openen' }).click();
      const menu = page.locator('dialog#mobiel-menu');
      await expect(menu).toBeVisible();
      const m = (await overgangen(menu)).filter((o) => o.prop !== 'display' && o.prop !== 'overlay' && !o.pseudo);
      expect(m.map((o) => o.prop)).toEqual(['opacity']);
      expect(m[0].duur).toBe(150);
      expect(await menu.evaluate((el) => getComputedStyle(el).clipPath)).toBe('none');
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
    }

    await page.goto('/galerij');
    await page.locator('[data-galerij-tegel]').first().click();
    const lb = page.locator('dialog[data-lightbox]');
    await expect(lb).toBeVisible();
    const fade = await lb.evaluate((el) => {
      const cs = getComputedStyle(el);
      return [cs.animationName, cs.animationDuration];
    });
    expect(fade).toEqual(['lightbox-fade', '0.15s']);
    expect((await opgenomenAnimaties(page)).filter((a) => a.doel.includes('lightbox'))).toEqual([]);
  });

  test('visuele controle: zijpaneel op 1280px, bottom sheet tijdens vegen en menu op 375px', async ({ page }, testInfo) => {
    await page.goto('/aanbod');
    await knop(page).click();
    await page.waitForTimeout(220);
    await testInfo.attach('paneel-halverwege', { body: await page.screenshot(), contentType: 'image/png' });
    await wachtOpAnimaties(page);
    await testInfo.attach('paneel-open', { body: await page.screenshot(), contentType: 'image/png' });
    await page.keyboard.press('Escape');
    await expect(paneel(page)).toBeHidden();
    if (isMobiel(testInfo.project.name)) {
      await page.getByRole('button', { name: 'Menu openen' }).click();
      await page.waitForTimeout(250);
      await testInfo.attach('menu-halverwege', { body: await page.screenshot(), contentType: 'image/png' });
    }
  });
});
