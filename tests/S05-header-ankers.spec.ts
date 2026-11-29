import { test, expect, type Page, type Locator } from '@playwright/test';

/**
 * S05 – bug B1: de sticky header mag ankerdoelen (en <main> na de skiplink)
 * niet bedekken. Oplossing: scroll-padding-top op <html>.
 */

/** Onderkant van de zichtbare header en bovenkant van het doel (in px t.o.v. het venster). */
async function posities(page: Page, doel: Locator) {
  const headerOnder = await page
    .locator('header.site-header')
    .evaluate((el) => el.getBoundingClientRect().bottom);
  const box = await doel.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom };
  });
  return { headerOnder, ...box, venster: page.viewportSize()!.height };
}

/** Wacht tot de header uitgekrompen is (overgang 300ms) en controleert dat het doel er volledig onder staat. */
async function verwachtOnderHeader(page: Page, doel: Locator) {
  await expect
    .poll(async () => {
      const p = await posities(page, doel);
      return p.top >= p.headerOnder && p.bottom <= p.venster;
    }, { message: 'doel staat volledig onder de header en in beeld' })
    .toBe(true);
}

async function maakLang(page: Page) {
  await page.evaluate(() => {
    const blok = document.createElement('div');
    blok.style.height = '3000px';
    document.querySelector('main')!.append(blok);
  });
}

test.describe('S05 – B1: sticky header bedekt geen ankerdoelen', () => {
  test('html heeft scroll-padding-top: volle headerhoogte + 16px', async ({ page }, testInfo) => {
    await page.goto('/');
    const padding = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop));
    expect(padding).toBe(testInfo.project.name === 'desktop' ? 112 : 80);
  });

  test('375px: na /aanbod#allergenen staat de titel volledig onder de header', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobiel', 'mobiele weergave');
    await page.goto('/aanbod#allergenen');
    const titel = page.locator('#allergenen');
    expect(await page.evaluate(() => window.scrollY), 'de pagina is naar het anker gesprongen').toBeGreaterThan(0);
    await verwachtOnderHeader(page, titel);
  });

  test('375px: via de footerlink "Allergenen" staat de titel volledig onder de header', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobiel', 'mobiele weergave');
    await page.goto('/');
    await page.locator('footer.site-footer').getByRole('link', { name: 'Allergenen' }).click();
    await expect(page).toHaveURL(/\/aanbod#allergenen$/);
    await verwachtOnderHeader(page, page.locator('#allergenen'));
  });

  test('desktop: na de skiplink staan <main> en de h1 volledig onder de header', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktopweergave');
    await page.goto('/contact');
    await maakLang(page);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Naar de inhoud' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#inhoud')).toBeFocused();
    await verwachtOnderHeader(page, page.locator('main#inhoud h1'));
    const p = await posities(page, page.locator('main#inhoud'));
    expect(p.top).toBeGreaterThanOrEqual(p.headerOnder);
  });

  test('een anker diep in een lange pagina staat onder de compacte header', async ({ page }) => {
    await page.goto('/galerij');
    await maakLang(page);
    await page.evaluate(() => {
      const doel = document.createElement('h2');
      doel.id = 'testanker';
      doel.textContent = 'Testanker';
      document.querySelector('main')!.append(doel);
      const rest = document.createElement('div');
      rest.style.height = '1500px';
      document.querySelector('main')!.append(rest);
    });
    await page.evaluate(() => {
      location.hash = 'testanker';
    });
    await expect(page.locator('header.site-header')).toHaveClass(/is-compact/);
    await verwachtOnderHeader(page, page.locator('#testanker'));
  });
});
