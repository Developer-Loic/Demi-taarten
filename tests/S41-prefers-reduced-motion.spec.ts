import { test, expect, type Page } from '@playwright/test';
import { neemAnimatiesOp, opgenomenAnimaties, scrolNaarOnder, verzamelVTAnimaties, wachtOpAnimaties } from './hulp/beweging';
import { STANDAARD_MANDJE, zetMandje } from './hulp/mandje';
import { form, vulGeldigIn, zetEindpunt } from './hulp/bestellen';

/**
 * S41 – Beperkte beweging (prefers-reduced-motion).
 * Draait in beide Playwright-projecten (mobiel 375px en desktop 1280px).
 */

const PAGINAS = [
  '/',
  '/aanbod',
  '/galerij',
  '/winkelmandje',
  '/bestellen',
  '/over-mij',
  '/contact',
  '/privacy',
  '/voorwaarden',
  '/bestaat-niet',
];

const SLUG = 'framboos-pistache-cake';
const isMobiel = (naam: string) => naam === 'mobiel';

/** Alle animaties (CSS én Web Animations API) die nog lopen of nog moeten starten en langer duren dan `max` ms. */
function langeAnimaties(page: Page, max = 150) {
  return page.evaluate((grens) => {
    return document
      .getAnimations()
      .filter((a) => a.playState !== 'finished')
      .map((a) => {
        const e = a.effect as KeyframeEffect | null;
        const t = e?.getComputedTiming();
        const doel = e?.target as Element | null;
        return {
          naam: (a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? 'waapi',
          doel: `${doel?.tagName.toLowerCase() ?? '?'}.${doel?.getAttribute('class') ?? ''}${e?.pseudoElement ?? ''}`,
          duur: t?.iterations === Infinity ? Infinity : Number(t?.activeDuration ?? 0),
        };
      })
      .filter((a) => a.duur > grens);
  }, max);
}

test.describe('S41 – Beperkte beweging (prefers-reduced-motion)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });

  test('globale vangnetregel: animaties en overgangen 0.01ms, één herhaling, scroll-behavior auto; korte fades 150ms', async ({ page }) => {
    await page.goto('/aanbod');
    const stijl = await page.evaluate(() => {
      const knop = document.querySelector('.knop')!;
      const cs = getComputedStyle(knop);
      const voor = getComputedStyle(knop, '::before');
      const toast = getComputedStyle(document.querySelector('[data-toast]')!);
      return {
        klasse: document.documentElement.classList.contains('minder-beweging'),
        knopTransitie: cs.transitionDuration,
        knopAnimatieHerhaling: cs.animationIterationCount,
        voorTransitie: voor.transitionDuration,
        scroll: getComputedStyle(document.documentElement).scrollBehavior,
        toastTransitie: toast.transitionDuration,
        durReduced: getComputedStyle(document.documentElement).getPropertyValue('--dur-reduced').trim(),
      };
    });
    expect(stijl.klasse).toBe(true);
    for (const d of stijl.knopTransitie.split(',')) expect(parseFloat(d)).toBeLessThanOrEqual(0.00001);
    for (const d of stijl.voorTransitie.split(',')) expect(parseFloat(d)).toBeLessThanOrEqual(0.00001);
    expect(stijl.knopAnimatieHerhaling).toBe('1');
    expect(stijl.scroll).toBe('auto');
    // Na het minifyen kan de waarde als ".15s" staan
    const ms = parseFloat(stijl.durReduced) * (stijl.durReduced.endsWith('ms') ? 1 : 1000);
    expect(ms).toBe(150);
    expect(stijl.toastTransitie).toBe('0.15s');
  });

  test('alle data-reveal-elementen zijn meteen zichtbaar (opacity 1, geen transform) bij het laden', async ({ page }) => {
    for (const pad of ['/', '/aanbod', '/galerij', '/over-mij', '/contact']) {
      await page.goto(pad);
      const verborgen = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-stagger] > *')]
          .map((el) => {
            const cs = getComputedStyle(el);
            return { el: el.className || el.tagName, opacity: cs.opacity, transform: cs.transform, clip: cs.clipPath };
          })
          .filter((s) => s.opacity !== '1' || s.transform !== 'none' || (s.clip !== 'none' && s.clip !== 'inset(0px)')),
      );
      expect(verborgen, pad).toEqual([]);
    }
  });

  test('de hero-intro speelt niet en de ronde badge staat stil', async ({ page }) => {
    await page.goto('/');
    const hero = await page.evaluate(() => ({
      animaties: document
        .querySelector('.hero')!
        .getAnimations({ subtree: true })
        .map((a) => (a as CSSAnimation).animationName),
      badge: getComputedStyle(document.querySelector('.badge__tekst')!).animationName,
      titel: getComputedStyle(document.querySelector('.hero__regel--1')!).opacity,
    }));
    expect(hero.animaties).toEqual([]);
    expect(hero.badge).toBe('none');
    expect(hero.titel).toBe('1');
  });

  test('geen parallax en geen vliegende thumbnail', async ({ page }) => {
    await neemAnimatiesOp(page);
    await page.goto('/');
    await page.mouse.wheel(0, 600);
    await page.evaluate(() => window.scrollBy(0, 600));
    await page.waitForTimeout(200);
    const transforms = await page.locator('[data-parallax]').evaluateAll((els) => els.map((el) => getComputedStyle(el).transform));
    for (const t of transforms) expect(t).toBe('none');

    await page.goto('/aanbod');
    await page.locator(`article#${SLUG} [data-mandje-toevoegen]`).click();
    await expect(page.locator('header [data-mandje-teller]')).toHaveText('1');
    await page.waitForTimeout(700);
    await expect(page.locator('.vlieg-foto')).toHaveCount(0);
    expect(await opgenomenAnimaties(page)).toEqual([]);
  });

  test('paginaovergangen zijn een crossfade van max. 150ms', async ({ page }) => {
    await page.goto('/');
    const verzamel = verzamelVTAnimaties(page, 1200);
    await page.locator('footer a[href="/contact"]').first().click();
    const vt = await verzamel;
    await expect(page).toHaveURL(/\/contact/);
    for (const a of vt) {
      expect(a.duur, `${a.pseudo} ${a.naam}`).toBeLessThanOrEqual(150);
      expect(a.naam).toMatch(/^vt-fade-(in|uit)$/);
    }
  });

  test('allergenenpaneel, mobiel menu, lightbox en toast verschijnen met enkel een fade (max. 150ms), zonder schuiven', async ({ page }, info) => {
    await page.goto('/aanbod');
    // Allergenenpaneel
    await page.locator(`article#${SLUG} [data-allergenen-knop]`).click();
    const paneel = page.locator(`dialog#allergenen-${SLUG}`);
    await expect(paneel).toBeVisible();
    const p = await paneel.evaluate((el) => ({
      transform: getComputedStyle(el).transform,
      duren: getComputedStyle(el).transitionDuration,
    }));
    expect(p.transform).toBe('none');
    for (const d of p.duren.split(',')) expect(parseFloat(d)).toBeLessThanOrEqual(0.15);
    expect(await langeAnimaties(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(paneel).toBeHidden();

    // Toast verschijnt nog steeds (informatief), zonder schuiven
    await page.locator(`article#${SLUG} [data-mandje-toevoegen]`).click();
    const toast = page.locator('[data-toast]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Toegevoegd aan je mandje');
    expect(await toast.evaluate((el) => getComputedStyle(el).transform)).toBe('none');
    expect(await langeAnimaties(page)).toEqual([]);

    // Mobiel menu
    if (isMobiel(info.project.name)) {
      await page.getByRole('button', { name: 'Menu openen' }).click();
      const menu = page.locator('dialog.mobiel-menu');
      await expect(menu).toBeVisible();
      expect(await menu.evaluate((el) => getComputedStyle(el).clipPath)).toBe('none');
      expect(await langeAnimaties(page)).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
    }

    // Lightbox
    await page.goto('/galerij');
    await page.locator('[data-galerij-tegel]').first().click();
    const lightbox = page.locator('dialog.lightbox');
    await expect(lightbox).toBeVisible();
    expect(await langeAnimaties(page)).toEqual([]);
    const lb = await lightbox.evaluate((el) => getComputedStyle(el).animationDuration);
    expect(parseFloat(lb)).toBeLessThanOrEqual(0.15);
  });

  test('teller-badge, aantallen en bedragen veranderen zonder bounce of rol-animatie', async ({ page }) => {
    await neemAnimatiesOp(page);
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/winkelmandje');
    const rij = page.locator('[data-mandje-rij]').first();
    await rij.locator('[data-plus]').click();
    await expect(page.locator('header [data-mandje-teller]')).toHaveText('3');
    expect(await opgenomenAnimaties(page)).toEqual([]);
    expect(await langeAnimaties(page)).toEqual([]);
    // Geen tijdelijke kopieën van het oude cijfer, geen tellende bedragen
    expect(await page.locator('[data-teller]').count()).toBe(0);
  });

  test('op geen enkele pagina loopt een CSS-animatie langer dan 150ms (document.getAnimations)', async ({ page }) => {
    for (const pad of PAGINAS) {
      await page.goto(pad);
      expect(await langeAnimaties(page), `${pad} bij laden`).toEqual([]);
      await scrolNaarOnder(page);
      expect(await langeAnimaties(page), `${pad} na scrollen`).toEqual([]);
    }
  });

  test('JavaScript-animaties (Web Animations API, tellers, FLIP) worden overgeslagen', async ({ page }) => {
    await neemAnimatiesOp(page);
    await page.goto('/aanbod');
    await page.getByRole('button', { name: 'Cakes', exact: true }).first().click();
    await page.getByRole('button', { name: 'Alles', exact: true }).first().click();
    await page.goto('/galerij');
    await page.locator('[data-galerij-tegel]').first().click();
    await expect(page.locator('dialog.lightbox')).toBeVisible();
    await page.keyboard.press('Escape');
    expect(await opgenomenAnimaties(page)).toEqual([]);
  });

  test('alle functionaliteit werkt identiek: filters, mandje, formulier', async ({ page }) => {
    await zetMandje(page, []);
    const eindpunt = await zetEindpunt(page);
    await page.route(eindpunt, (r) => r.fulfill({ status: 200, body: '{}' }));
    await page.goto('/aanbod');
    const zichtbaar = page.locator('[data-product]:visible');
    const alle = await zichtbaar.count();
    await page.getByRole('button', { name: 'Brookies', exact: true }).first().click();
    await expect.poll(() => zichtbaar.count()).toBeLessThan(alle);
    await page.getByRole('button', { name: 'Alles', exact: true }).first().click();
    await expect.poll(() => zichtbaar.count()).toBe(alle);

    await page.locator(`article#${SLUG} [data-mandje-toevoegen]`).click();
    await expect(page.locator('header [data-mandje-teller]')).toHaveText('1');

    await page.goto('/bestellen');
    await vulGeldigIn(page);
    await form(page).getByRole('button', { name: /Verstuur bestelling/ }).click();
    const bevestiging = page.locator('[data-bevestiging]');
    await expect(bevestiging).toBeVisible();
    // Het strikje staat er meteen volledig (geen streepjes)
    const strik = await bevestiging.locator('[data-strik-tekening] path').first().evaluate((el) => ({
      dash: getComputedStyle(el).strokeDasharray,
      anim: getComputedStyle(el).animationName,
    }));
    expect(strik).toEqual({ dash: 'none', anim: 'none' });
  });
});

test.describe('S41 – StrikTekening tekent zich (zonder beperkte beweging)', () => {
  test('stroke-dasharray met eenheid; de lijnen tekenen zich in ca. 900ms', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await zetMandje(page, STANDAARD_MANDJE);
    const eindpunt = await zetEindpunt(page);
    await page.route(eindpunt, (r) => r.fulfill({ status: 200, body: '{}' }));
    await page.goto('/bestellen');
    await vulGeldigIn(page);
    await form(page).getByRole('button', { name: /Verstuur bestelling/ }).click();
    const pad = page.locator('[data-bevestiging] [data-strik-tekening] path').first();
    await expect(pad).toBeVisible();
    const info = await pad.evaluate((el) => {
      const a = el.getAnimations()[0] as CSSAnimation | undefined;
      return {
        dash: getComputedStyle(el).strokeDasharray,
        naam: a?.animationName,
        duur: a ? Number(a.effect!.getTiming().duration) : 0,
      };
    });
    expect(info.dash).toBe('1px');
    expect(info.naam).toBe('strik-tekenen');
    expect(info.duur).toBe(900);
    await wachtOpAnimaties(page);
    expect(await pad.evaluate((el) => getComputedStyle(el).strokeDashoffset)).toBe('0px');
  });
});
