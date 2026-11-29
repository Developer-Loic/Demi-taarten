import { test, expect, type Page } from '@playwright/test';
import { site } from '../src/config/site';

const items = ['Home', 'Aanbod', 'Galerij', 'Bestellen', 'Over mij', 'Contact'];

const hamburger = (page: Page) => page.getByRole('button', { name: 'Menu openen' });
const menu = (page: Page) => page.locator('dialog#mobiel-menu');

async function openMenu(page: Page) {
  await hamburger(page).click();
  await expect(menu(page)).toBeVisible();
}

test.describe('S06 – mobiel menu', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'mobiel', 'mobiel menu: enkel onder 1024px');
  });

  test('< 1024px: hamburger links, logo gecentreerd, mandje rechts; geen desktopmenu', async ({ page }) => {
    await page.goto('/');
    const header = page.locator('header.site-header');
    const knop = hamburger(page);
    const logo = header.getByRole('link', { name: /naar de startpagina/ });
    const mandje = header.getByRole('link', { name: /Winkelmandje/ });
    await expect(knop).toBeVisible();
    await expect(logo).toBeVisible();
    await expect(mandje).toBeVisible();
    await expect(page.locator('nav.hoofdnav')).toBeHidden();

    const breedte = page.viewportSize()!.width;
    const bKnop = (await knop.boundingBox())!;
    const bLogo = (await logo.boundingBox())!;
    const bMandje = (await mandje.boundingBox())!;
    expect(bKnop.x).toBeLessThan(breedte * 0.2);
    expect(Math.abs(bLogo.x + bLogo.width / 2 - breedte / 2)).toBeLessThanOrEqual(2);
    expect(bMandje.x + bMandje.width).toBeGreaterThan(breedte * 0.8);
    // Badge-element hoort bij het mandje-icoon.
    await expect(mandje.locator('[data-mandje-teller]')).toHaveCount(1);
  });

  test('hamburger: naam "Menu openen", aria-expanded=false, aria-controls naar het menu', async ({ page }) => {
    await page.goto('/');
    const knop = hamburger(page);
    await expect(knop).toHaveAttribute('aria-expanded', 'false');
    const id = await knop.getAttribute('aria-controls');
    expect(id).toBe('mobiel-menu');
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  });

  test('tik op hamburger: volledig scherm poederroze, 6 links in Cormorant 32px, strikje, Instagram, sluitknop', async ({
    page,
  }) => {
    await page.goto('/galerij');
    await expect(menu(page)).toBeHidden();
    await openMenu(page);
    await expect(hamburger(page)).toHaveAttribute('aria-expanded', 'true');

    const m = menu(page);
    const box = (await m.boundingBox())!;
    const vp = page.viewportSize()!;
    expect(box.x).toBe(0);
    expect(box.y).toBe(0);
    expect(box.width).toBe(vp.width);
    expect(box.height).toBe(vp.height);
    expect(await m.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(243, 225, 218)');

    const links = m.getByRole('navigation', { name: 'Mobiel menu' }).getByRole('link');
    await expect(links).toHaveText(items);
    // Onder elkaar.
    const ys = await links.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
    for (let i = 1; i < ys.length; i++) expect(ys[i]).toBeGreaterThan(ys[i - 1]);
    const s = await links.first().evaluate((el) => {
      const c = getComputedStyle(el);
      return { font: c.fontFamily, size: c.fontSize };
    });
    expect(s.font).toMatch(/^"?Cormorant Garamond/);
    expect(s.size).toBe('32px');

    // Strikje-scheider (decoratief) onder de links.
    const strik = m.locator('.strik-scheider');
    await expect(strik).toBeVisible();
    await expect(strik).toHaveAttribute('aria-hidden', 'true');
    const strikY = (await strik.boundingBox())!.y;
    expect(strikY).toBeGreaterThan(ys[ys.length - 1]);

    // Instagram-link onderaan.
    const ig = m.getByRole('link', { name: /Instagram/ });
    await expect(ig).toBeVisible();
    await expect(ig).toHaveAttribute('href', site.instagram.url);
    await expect(ig).toHaveAttribute('target', '_blank');
    await expect(ig).toHaveAttribute('rel', /\bnoopener\b/);
    expect((await ig.boundingBox())!.y).toBeGreaterThan(strikY);

    // Sluitknop rechtsboven.
    const sluit = m.getByRole('button', { name: 'Menu sluiten' });
    await expect(sluit).toBeVisible();
    const bSluit = (await sluit.boundingBox())!;
    expect(bSluit.x + bSluit.width).toBeGreaterThan(vp.width * 0.8);
    expect(bSluit.y).toBeLessThan(80);
    expect(bSluit.width).toBeGreaterThanOrEqual(44);
    expect(bSluit.height).toBeGreaterThanOrEqual(44);
  });

  test('Esc sluit het menu en zet de focus terug op de hamburger', async ({ page }) => {
    await page.goto('/');
    await openMenu(page);
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    await expect(hamburger(page)).toBeFocused();
    await expect(hamburger(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('× sluit het menu en zet de focus terug op de hamburger', async ({ page }) => {
    await page.goto('/');
    await openMenu(page);
    await menu(page).getByRole('button', { name: 'Menu sluiten' }).click();
    await expect(menu(page)).toBeHidden();
    await expect(hamburger(page)).toBeFocused();
    await expect(hamburger(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('focus blijft in het menu (Tab en Shift+Tab) en de pagina eronder scrolt niet', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      const blok = document.createElement('div');
      blok.style.height = '3000px';
      document.querySelector('main')!.append(blok);
    });
    await openMenu(page);

    const inMenu = () => page.evaluate(() => !!document.activeElement?.closest('#mobiel-menu'));
    expect(await inMenu()).toBe(true);
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      expect(await inMenu(), `Tab ${i + 1}`).toBe(true);
    }
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Shift+Tab');
      expect(await inMenu(), `Shift+Tab ${i + 1}`).toBe(true);
    }

    // Scroll-lock op de pagina.
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
    await page.mouse.move(150, 400);
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
  });

  test('tik op een link navigeert en het menu is daarna gesloten', async ({ page }) => {
    await page.goto('/');
    await openMenu(page);
    await menu(page).getByRole('link', { name: 'Aanbod' }).click();
    await expect(page).toHaveURL(/\/aanbod\/?$/);
    await expect(page.locator('h1')).toHaveText('Onze lekkernijen'); // h1 van Aanbod sinds S17
    await expect(menu(page)).toBeHidden();
    await expect(hamburger(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('actieve pagina is in het mobiele menu gemarkeerd met aria-current="page"', async ({ page }) => {
    await page.goto('/over-mij');
    await openMenu(page);
    const actief = menu(page).locator('[aria-current="page"]');
    await expect(actief).toHaveCount(1);
    await expect(actief).toHaveText('Over mij');
  });

  test('op 375px volledig bruikbaar: geen horizontale scroll, links ≥ 44px hoog', async ({ page }) => {
    await page.goto('/contact');
    await openMenu(page);
    const hoogtes = await menu(page)
      .getByRole('link')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    for (const h of hoogtes) expect(h).toBeGreaterThanOrEqual(44);
    const overloop = await menu(page).evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overloop).toBeLessThanOrEqual(0);
  });
});

test.describe('S06 – mobiel menu op desktop', () => {
  test('op 1280px is de hamburgerknop niet zichtbaar', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktopweergave');
    await page.goto('/');
    await expect(page.locator('[data-menu-open]')).toBeHidden();
    await expect(menu(page)).toBeHidden();
  });
});
