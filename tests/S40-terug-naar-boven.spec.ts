import { test, expect, type Page } from '@playwright/test';
import { verschuiving } from './hulp/beweging';
import { STANDAARD_MANDJE, zetMandje } from './hulp/mandje';

const knop = (page: Page) => page.locator('[data-terug-boven]');
const scrolNaar = async (page: Page, factor: number) => {
  await page.evaluate((f) => window.scrollTo({ top: window.innerHeight * f, behavior: 'instant' as ScrollBehavior }), factor);
  await page.waitForTimeout(450);
};

/** Overlappen twee rechthoeken? */
const overlapt = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

test.describe('S40 – Terug naar boven', () => {
  test('na meer dan 2 schermhoogtes verschijnt rechtsonder een ronde knop (44×44) "Terug naar boven" met fade + slide-up', async ({ page }) => {
    await page.goto('/aanbod');
    await expect(knop(page)).toBeHidden();
    await scrolNaar(page, 1.8);
    await expect(knop(page)).toBeHidden();
    // Overgang: opacity + transform (van 12px lager).
    const voor = await knop(page).evaluate((el) => [getComputedStyle(el).transform, getComputedStyle(el).transitionProperty]);
    expect(verschuiving(voor[0]).y).toBe(12);
    expect(voor[1]).toContain('opacity');
    expect(voor[1]).toContain('transform');
    await scrolNaar(page, 2.3);
    const k = page.getByRole('button', { name: 'Terug naar boven' });
    await expect(k).toBeVisible();
    const b = (await k.boundingBox())!;
    const vp = page.viewportSize()!;
    expect(b.width).toBe(44);
    expect(b.height).toBe(44);
    expect(await k.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('50%');
    expect(vp.width - (b.x + b.width)).toBeLessThan(40);
    expect(vp.height - (b.y + b.height)).toBeLessThan(40);
    expect(verschuiving(await k.evaluate((el) => getComputedStyle(el).transform)).y).toBe(0);
    await expect(k).toHaveCSS('opacity', '1');
  });

  test('terug onder 2 schermhoogtes: de knop verdwijnt en is niet meer focusbaar', async ({ page }) => {
    await page.goto('/aanbod');
    await scrolNaar(page, 2.5);
    await expect(knop(page)).toBeVisible();
    await expect(knop(page)).not.toHaveAttribute('inert', '');
    await scrolNaar(page, 1);
    await expect(knop(page)).toBeHidden();
    await expect(knop(page)).toHaveAttribute('inert', '');
    await expect(knop(page)).toHaveAttribute('aria-hidden', 'true');
    await knop(page).evaluate((el: HTMLElement) => el.focus());
    await expect(knop(page)).not.toBeFocused();
  });

  test('klik: de pagina scrolt vloeiend naar boven en de focus gaat naar de bovenkant van de pagina', async ({ page }) => {
    await page.goto('/aanbod');
    await scrolNaar(page, 3);
    const start = await page.evaluate(() => window.scrollY);
    // Volg de scrollpositie per frame: vloeiend = er zijn tussenstanden.
    const posities = page.evaluate(
      () =>
        new Promise<number[]>((klaar) => {
          const lijst: number[] = [];
          const einde = performance.now() + 1500;
          const tik = () => {
            lijst.push(window.scrollY);
            if (performance.now() < einde && window.scrollY > 0) requestAnimationFrame(tik);
            else klaar(lijst);
          };
          requestAnimationFrame(tik);
        }),
    );
    await knop(page).click();
    const tussen = (await posities).filter((y) => y > 0 && y < start);
    expect(tussen.length).toBeGreaterThan(1);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('[data-paginatop]')).toBeFocused();
    // De volgende Tab is de skiplink.
    await page.keyboard.press('Tab');
    await expect(page.locator('.skiplink, [href="#inhoud"], a[href^="#"]').first()).toBeFocused();
  });

  test('geen overlap met de toast of de sticky totaalbalk van het mandje', async ({ page }, testInfo) => {
    await page.goto('/aanbod');
    await page.locator('[data-mandje-toevoegen]').last().scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    expect(await page.evaluate(() => window.scrollY > window.innerHeight * 2)).toBe(true);
    await expect(knop(page)).toBeVisible();
    // Een mandje-knop die nu in beeld staat.
    const i = await page.locator('[data-mandje-toevoegen]').evaluateAll((els) =>
      els.findLastIndex((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.top >= 0 && r.bottom <= window.innerHeight;
      }),
    );
    expect(i).toBeGreaterThanOrEqual(0);
    await page.locator('[data-mandje-toevoegen]').nth(i).click();
    const toast = page.locator('[data-toast]');
    await expect(toast).toBeVisible();
    await page.waitForTimeout(450);
    if (testInfo.project.name === 'mobiel') {
      await expect(knop(page)).toBeHidden();
    } else {
      await expect(knop(page)).toBeVisible();
      expect(overlapt((await knop(page).boundingBox())!, (await toast.boundingBox())!)).toBe(false);
    }

    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/winkelmandje');
    await page.setViewportSize({ width: page.viewportSize()!.width, height: 400 });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(450);
    const balk = page.locator('[data-mandje-balk]');
    if (testInfo.project.name === 'mobiel') {
      await expect(balk).toBeVisible();
      await expect(knop(page)).toBeHidden();
    } else if (await knop(page).isVisible()) {
      expect(overlapt((await knop(page).boundingBox())!, (await page.locator('[data-mandje-overzicht], .mandje__overzicht').first().boundingBox())!)).toBe(false);
    }
  });

  test('prefers-reduced-motion: meteen naar boven, de knop verschijnt zonder slide', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/aanbod');
    expect(verschuiving(await knop(page).evaluate((el) => getComputedStyle(el).transform)).y).toBe(0);
    await scrolNaar(page, 3);
    await expect(knop(page)).toBeVisible();
    await knop(page).click();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('[data-paginatop]')).toBeFocused();
  });

  test('werkt ook na client-side navigatie', async ({ page }, testInfo) => {
    await page.goto('/');
    if (testInfo.project.name === 'mobiel') {
      await page.getByRole('button', { name: 'Menu openen' }).click();
      await page.waitForTimeout(400);
      await page.locator('dialog#mobiel-menu').getByRole('link', { name: 'Galerij', exact: true }).click();
    } else {
      await page.getByRole('navigation', { name: 'Hoofdmenu' }).getByRole('link', { name: 'Galerij', exact: true }).click();
    }
    await expect(page).toHaveURL(/\/galerij$/);
    await page.waitForTimeout(700);
    await scrolNaar(page, 2.5);
    await expect(knop(page)).toBeVisible();
    await knop(page).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
});
