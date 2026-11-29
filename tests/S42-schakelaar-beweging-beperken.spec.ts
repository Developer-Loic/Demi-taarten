import { test, expect, type Page } from '@playwright/test';
import { neemAnimatiesOp, opgenomenAnimaties } from './hulp/beweging';

/**
 * S42 – Schakelaar "Beweging beperken" in de footer.
 * Draait in beide Playwright-projecten (mobiel 375px en desktop 1280px).
 */

const schakelaar = (page: Page) => page.getByRole('switch', { name: 'Beweging beperken' });
const heeftKlasse = (page: Page) => page.evaluate(() => document.documentElement.classList.contains('minder-beweging'));

/** Gedrag dat S41 vastlegt voor beperkte beweging, gemeten op /aanbod. */
async function bewegingsGedrag(page: Page) {
  return page.evaluate(() => {
    const knop = document.querySelector('.knop')!;
    return {
      knopTransitie: Math.max(...getComputedStyle(knop).transitionDuration.split(',').map((d) => parseFloat(d))),
      toastTransitie: getComputedStyle(document.querySelector('[data-toast]')!).transitionDuration,
      revealVerborgen: [...document.querySelectorAll('[data-reveal], [data-reveal-stagger] > *')].filter(
        (el) => getComputedStyle(el).opacity !== '1',
      ).length,
    };
  });
}

test.describe('S42 – Schakelaar "Beweging beperken"', () => {
  test('in de groene footerbalk staat een schakelaar (role="switch", aria-checked)', async ({ page }) => {
    await page.goto('/');
    const s = schakelaar(page);
    await expect(s).toHaveCount(1);
    await expect(s).toHaveAttribute('aria-checked', 'false');
    expect(await s.evaluate((el) => el.tagName)).toBe('BUTTON');
    expect(await s.evaluate((el) => !!el.closest('.site-footer__onder'))).toBe(true);
  });

  test('aanzetten geeft <html> de klasse .minder-beweging met hetzelfde gedrag als prefers-reduced-motion, zonder herladen', async ({ page }) => {
    // Referentie: het gedrag met de toestelinstelling (S41)
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/aanbod');
    const verwacht = await bewegingsGedrag(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    await neemAnimatiesOp(page);
    await page.goto('/aanbod');
    expect(await heeftKlasse(page)).toBe(false);
    let herladen = false;
    page.on('load', () => (herladen = true));
    await schakelaar(page).click();
    await expect(schakelaar(page)).toHaveAttribute('aria-checked', 'true');
    expect(await heeftKlasse(page)).toBe(true);
    expect(herladen).toBe(false);
    expect(await bewegingsGedrag(page)).toEqual(verwacht);

    // Ook de JavaScript-animaties vallen weg: geen vliegende thumbnail
    await page.locator('article#framboos-pistache-cake [data-mandje-toevoegen]').click();
    await page.waitForTimeout(700);
    await expect(page.locator('.vlieg-foto')).toHaveCount(0);
    expect(await opgenomenAnimaties(page)).toEqual([]);

    // Weer uitzetten herstelt de beweging
    await schakelaar(page).click();
    await expect(schakelaar(page)).toHaveAttribute('aria-checked', 'false');
    expect(await heeftKlasse(page)).toBe(false);
  });

  test('de keuze wordt bewaard en geldt na herladen en op andere pagina’s, al vanaf de <head>', async ({ page }) => {
    await page.goto('/');
    await schakelaar(page).click();
    expect(await page.evaluate(() => localStorage.getItem('demi-beweging'))).toBe('beperkt');

    // De klasse staat er al vóór de eerste weergave (geen flits van de hero-intro)
    await page.addInitScript(() => {
      document.addEventListener('readystatechange', () => {
        if (document.readyState === 'interactive') {
          (window as unknown as { __klasseBijParsen: boolean }).__klasseBijParsen =
            document.documentElement.classList.contains('minder-beweging');
        }
      });
    });
    await page.reload();
    expect(await page.evaluate(() => (window as unknown as { __klasseBijParsen: boolean }).__klasseBijParsen)).toBe(true);
    await expect(schakelaar(page)).toHaveAttribute('aria-checked', 'true');
    const hero = await page.evaluate(() => document.querySelector('.hero')!.getAnimations({ subtree: true }).length);
    expect(hero).toBe(0);

    await page.goto('/contact');
    expect(await heeftKlasse(page)).toBe(true);
    await expect(schakelaar(page)).toHaveAttribute('aria-checked', 'true');
  });

  test('staat het toestel op reduced motion, dan staat de schakelaar standaard aan', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(schakelaar(page)).toHaveAttribute('aria-checked', 'true');
    expect(await heeftKlasse(page)).toBe(true);
  });

  test('de staat blijft na client-side navigatie (ClientRouter)', async ({ page }) => {
    await page.goto('/');
    await schakelaar(page).click();
    await page.evaluate(() => ((window as unknown as { __zelfdeDocument: boolean }).__zelfdeDocument = true));
    await page.locator('footer a[href="/contact"]').first().click();
    await expect(page).toHaveURL(/\/contact/);
    // Zelfde document = client-side navigatie
    expect(await page.evaluate(() => (window as unknown as { __zelfdeDocument?: boolean }).__zelfdeDocument)).toBe(true);
    expect(await heeftKlasse(page)).toBe(true);
    await expect(schakelaar(page)).toHaveAttribute('aria-checked', 'true');
    // en weer uit na een volgende navigatie
    await schakelaar(page).click();
    await page.locator('footer a[href="/privacy"]').first().click();
    await expect(page).toHaveURL(/\/privacy/);
    expect(await heeftKlasse(page)).toBe(false);
    await expect(schakelaar(page)).toHaveAttribute('aria-checked', 'false');
  });

  test('bereikbaar met toetsenbord, klikvlak van minstens 44px en zichtbare focus', async ({ page }) => {
    await page.goto('/privacy');
    const s = schakelaar(page);
    // Tab tot de schakelaar
    let gevonden = false;
    for (let i = 0; i < 80 && !gevonden; i++) {
      await page.keyboard.press('Tab');
      gevonden = await s.evaluate((el) => el === document.activeElement);
    }
    expect(gevonden).toBe(true);
    const focus = await s.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { stijl: cs.outlineStyle, breedte: parseFloat(cs.outlineWidth), visible: el.matches(':focus-visible') };
    });
    expect(focus.visible).toBe(true);
    expect(focus.stijl).not.toBe('none');
    expect(focus.breedte).toBeGreaterThanOrEqual(2);

    const vak = (await s.boundingBox())!;
    expect(vak.height).toBeGreaterThanOrEqual(44);
    expect(vak.width).toBeGreaterThanOrEqual(44);

    await page.keyboard.press('Space');
    await expect(s).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('Enter');
    await expect(s).toHaveAttribute('aria-checked', 'false');
  });
});
