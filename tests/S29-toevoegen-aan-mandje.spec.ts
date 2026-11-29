import { test, expect, type Page } from '@playwright/test';
import { leesMandjeOpslag, zetMandje } from './hulp/mandje';

const SLUG = 'framboos-pistache-cake';
const NAAM = 'Framboos-pistache cake';
const kaart = (page: Page, slug = SLUG) => page.locator(`article#${slug}`);
const knop = (page: Page, slug = SLUG) => kaart(page, slug).locator('[data-mandje-toevoegen]');
const badge = (page: Page) => page.locator('header [data-mandje-teller]');
const mandjeLink = (page: Page) => page.locator('header [data-mandje-link]');
const aankondiging = (page: Page) => page.locator('[data-mandje-aankondiging]');

test.describe('S29 – Toevoegen aan het mandje', () => {
  test('op /aanbod voegt de knop het product met aantal 1 toe; nog eens klikken verhoogt het aantal', async ({ page }) => {
    await page.goto('/aanbod');
    await knop(page).click();
    await expect.poll(() => leesMandjeOpslag(page)).toEqual([{ slug: SLUG, aantal: 1 }]);
    await expect(knop(page)).not.toHaveAttribute('data-staat', /./, { timeout: 3000 });
    await knop(page).click();
    await expect.poll(() => leesMandjeOpslag(page)).toEqual([{ slug: SLUG, aantal: 2 }]);
  });

  test('ook op Home (favorieten) voegt de knop toe', async ({ page }) => {
    await page.goto('/');
    const eerste = page.locator('[data-favorieten] [data-mandje-toevoegen]').first();
    await eerste.scrollIntoViewIfNeeded();
    const slug = await eerste.evaluate((k) => k.closest('[data-product]')!.getAttribute('data-product'));
    await eerste.click();
    await expect.poll(() => leesMandjeOpslag(page)).toEqual([{ slug, aantal: 1 }]);
  });

  test('de badge toont meteen het nieuwe totaal, de naam van het icoon en de aria-live-melding kloppen', async ({ page }) => {
    await zetMandje(page, [{ slug: 'klassieke-brookies', aantal: 1 }]);
    await page.goto('/aanbod');
    await expect(badge(page)).toHaveText('1');
    await knop(page).click();
    await expect(badge(page)).toHaveText('2');
    await expect(badge(page)).toBeVisible();
    await expect(mandjeLink(page)).toHaveAttribute('aria-label', 'Winkelmandje, 2 items');
    await expect(aankondiging(page)).toHaveAttribute('aria-live', 'polite');
    await expect(aankondiging(page)).toHaveText(`${NAAM} toegevoegd. 2 items in je mandje.`);
  });

  test('op 10 stuks wordt het aantal niet verhoogd en wordt het maximum aangekondigd', async ({ page }) => {
    await zetMandje(page, [{ slug: SLUG, aantal: 10 }]);
    await page.goto('/aanbod');
    await knop(page).click();
    await expect(aankondiging(page)).toHaveText(`Maximum bereikt voor ${NAAM}.`);
    expect(await leesMandjeOpslag(page)).toEqual([{ slug: SLUG, aantal: 10 }]);
    await expect(badge(page)).toHaveText('10');
  });

  test('feedback: "✓ Toegevoegd" in pistache-groen, na ca. 1,5s weer "In mijn mandje"', async ({ page }) => {
    await page.goto('/aanbod');
    const k = knop(page);
    await k.click();
    await expect(k).toHaveAttribute('data-staat', 'toegevoegd');
    const klaar = k.locator('.mandje-staat--klaar');
    await expect(klaar).toBeVisible();
    await expect(klaar).toHaveText(/Toegevoegd/);
    await expect(klaar.locator('svg')).toHaveCount(1); // het vinkje
    const kleur = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--c-success').trim(),
    );
    const kleurRgb = await page.evaluate((c) => {
      const d = document.createElement('div');
      d.style.color = c;
      document.body.append(d);
      const r = getComputedStyle(d).color;
      d.remove();
      return r;
    }, kleur);
    await expect.poll(() => k.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(kleurRgb);
    await expect(k).not.toHaveAttribute('data-staat', /./, { timeout: 2500 });
    await expect(k.locator('.mandje-staat--normaal')).toBeVisible();
    await expect(k.locator('.mandje-staat--normaal')).toHaveText(/In mijn mandje/i);
  });

  test('tabblad B toont het juiste aantal (storage-event én na herladen)', async ({ page, context }) => {
    await page.goto('/aanbod');
    const b = await context.newPage();
    await b.goto('/');
    await expect(b.locator('header [data-mandje-teller]')).toBeHidden();
    await knop(page).click();
    await expect(b.locator('header [data-mandje-teller]')).toHaveText('1');
    await b.reload();
    await expect(b.locator('header [data-mandje-teller]')).toHaveText('1');
    await b.close();
  });

  test('de knop blijft binnen de kaart en de kaarthoogte verspringt niet tijdens de feedback', async ({ page }) => {
    await page.goto('/aanbod');
    const k = knop(page);
    const kaartVoor = (await kaart(page).boundingBox())!;
    const knopVoor = (await k.boundingBox())!;
    await k.click();
    for (const staat of ['bezig', 'toegevoegd']) {
      await expect(k).toHaveAttribute('data-staat', staat);
      const kb = (await kaart(page).boundingBox())!;
      const nb = (await k.boundingBox())!;
      expect(Math.abs(kb.height - kaartVoor.height)).toBeLessThan(1);
      expect(Math.abs(nb.height - knopVoor.height)).toBeLessThan(1);
      expect(nb.x).toBeGreaterThanOrEqual(kb.x - 0.5);
      expect(nb.x + nb.width).toBeLessThanOrEqual(kb.x + kb.width + 0.5);
      const overloop = await k.evaluate((el) => el.scrollWidth > el.clientWidth + 1);
      expect(overloop).toBe(false);
    }
  });
});
