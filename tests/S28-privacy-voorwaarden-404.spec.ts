import { test, expect, type Page } from '@playwright/test';

const paginas = [
  {
    pad: '/privacy',
    h1: 'Privacyverklaring',
    koppen: [/welke gegevens/i, /waarvoor/i, /hoe lang/i, /rechten/i, /contact/i],
  },
  {
    pad: '/voorwaarden',
    h1: 'Algemene voorwaarden',
    koppen: [/bestellen/i, /termijn/i, /betaling/i, /afhalen.*levering/i, /annuleren/i, /allergenen/i],
  },
];

const geenHorizontaleScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test.describe('S28 – Privacy, algemene voorwaarden en 404-pagina', () => {
  for (const p of paginas) {
    test(`${p.pad}: status 200, gedeelde layout, smalle container (720px) en h1 "${p.h1}"`, async ({ page }) => {
      const res = await page.goto(p.pad);
      expect(res!.status()).toBe(200);
      await expect(page.getByTestId('aankondigingsbalk')).toHaveCount(1);
      await expect(page.locator('header.site-header')).toHaveCount(1);
      await expect(page.locator('footer.site-footer')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.h1);
      const tekst = page.locator('[data-tekstpagina]');
      await expect(tekst).toHaveClass(/container--narrow/);
      expect(await tekst.evaluate((el) => getComputedStyle(el).maxWidth)).toBe('720px');
    });

    test(`${p.pad}: gemarkeerde voorbeeldtekst met de gevraagde kopjes`, async ({ page }) => {
      await page.goto(p.pad);
      const kader = page.locator('[data-voorbeeldkader]');
      await expect(kader).toBeVisible();
      await expect(kader).toContainText('Voorbeeldtekst – nog na te kijken door Demi');
      // Het kader staat bovenaan, vóór de eerste kop.
      const k = (await kader.boundingBox())!;
      const eersteKop = (await page.locator('[data-tekstpagina] h2').first().boundingBox())!;
      expect(k.y).toBeLessThan(eersteKop.y);

      const koppen = await page.locator('[data-tekstpagina] h2').allInnerTexts();
      expect(koppen).toHaveLength(p.koppen.length);
      p.koppen.forEach((re, i) => expect(koppen[i]).toMatch(re));
      for (const alinea of await page.locator('[data-tekstpagina] h2 + p, [data-tekstpagina] h2 + ul').all()) {
        expect((await alinea.innerText()).length).toBeGreaterThan(30);
      }
    });

    test(`${p.pad}: leesbaar (max. ca. 65 tekens per regel) en zonder horizontale scroll`, async ({ page }) => {
      await page.goto(p.pad);
      const maat = await page.locator('[data-tekstpagina] p').first().evaluate((el) => {
        const s = getComputedStyle(el);
        const c = document.createElement('canvas').getContext('2d')!;
        c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
        const gem = c.measureText('abcdefghijklmnopqrstuvwxyz ').width / 27;
        return el.getBoundingClientRect().width / gem;
      });
      expect(maat).toBeLessThanOrEqual(80);
      expect(await geenHorizontaleScroll(page)).toBeLessThanOrEqual(0);
    });
  }

  test('voorwaarden: de termijn komt uit de site-instellingen', async ({ page }) => {
    const { site } = await import('../src/config/site');
    await page.goto('/voorwaarden');
    await expect(page.locator('[data-tekstpagina]')).toContainText(`minstens ${site.minBestelTermijnDagen} dagen op voorhand`);
  });

  test('footerlinks naar Privacy en Algemene voorwaarden werken', async ({ page }) => {
    await page.goto('/');
    await page.locator('footer.site-footer').getByRole('link', { name: 'Privacy' }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacyverklaring');
    await page.locator('footer.site-footer').getByRole('link', { name: 'Algemene voorwaarden' }).click();
    await expect(page).toHaveURL(/\/voorwaarden$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Algemene voorwaarden');
  });

  test('de link bij de akkoord-checkbox op /bestellen werkt', async ({ page }) => {
    await page.goto('/bestellen');
    await page.locator('[data-bestelformulier] .vinkvak').getByRole('link', { name: 'algemene voorwaarden' }).click();
    await expect(page).toHaveURL(/\/voorwaarden$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Algemene voorwaarden');
  });

  test('niet-bestaande URL: 404-pagina in de huisstijl met titel, tekst en twee knoppen', async ({ page }) => {
    const res = await page.goto('/bestaat-niet');
    expect(res!.status()).toBe(404);
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Oeps, deze pagina is opgegeten');
    await expect(h1.locator('.script')).toHaveText('opgegeten');
    const blok = page.locator('[data-niet-gevonden]');
    expect((await blok.locator('.lead').innerText()).length).toBeGreaterThan(20);
    const home = blok.getByRole('link', { name: 'Naar home' });
    await expect(home).toHaveAttribute('href', '/');
    await expect(home).toHaveClass(/knop--primair/);
    const aanbod = blok.getByRole('link', { name: 'Bekijk het aanbod' });
    await expect(aanbod).toHaveAttribute('href', '/aanbod');
    await expect(aanbod).toHaveClass(/knop/);
    // Huisstijl: gedeelde layout en geen indexering.
    await expect(page.getByTestId('aankondigingsbalk')).toHaveCount(1);
    await expect(page.locator('footer.site-footer')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    expect(await geenHorizontaleScroll(page)).toBeLessThanOrEqual(0);
  });
});
