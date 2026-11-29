import { test, expect, type Page, type Locator } from '@playwright/test';
import { site } from '../src/config/site';
import { reviews } from '../src/data/reviews';

const BG = 'rgb(251, 244, 241)';
const POEDER = 'rgb(243, 225, 218)';
const GROEN = 'rgb(31, 61, 54)';
const KARAMEL = 'rgb(200, 149, 126)';
const EINDPUNT = 'https://formulier.test/nieuwsbrief';

const box = async (l: Locator) => (await l.boundingBox())!;
const band = (page: Page) => page.locator('main [data-nieuwsbrief-band]');

/** Volgorde van de directe kinderen van <main> (via hun data-kenmerk). */
async function secties(page: Page) {
  return page.locator('main > section').evaluateAll((els) =>
    els.map((el) => ({
      soort: [...el.attributes].map((a) => a.name).find((n) => n.startsWith('data-') && !n.startsWith('data-astro')) ?? '',
      kleur: getComputedStyle(el).backgroundColor,
    })),
  );
}

test.describe('S16 – Home: stappen, reviews, Instagram en nieuwsbrief', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('na de Over mij-teaser: "Hoe werkt bestellen?" met 3 glas-kaarten; stap 2 noemt de termijn', async ({ page }) => {
    const volgorde = (await secties(page)).map((s) => s.soort);
    expect(volgorde.indexOf('data-stappen')).toBe(volgorde.indexOf('data-over-mij-teaser') + 1);

    const sectie = page.locator('[data-stappen]');
    expect((await sectie.locator('.eyebrow').innerText()).trim()).toBe('ZO EENVOUDIG');
    const titel = sectie.getByRole('heading', { level: 2, name: 'Hoe werkt bestellen?' });
    await expect(titel.locator('.script')).toHaveText('bestellen');

    const kaarten = sectie.locator('[data-stap]');
    await expect(kaarten).toHaveCount(3);
    await expect(kaarten.getByRole('heading', { level: 3 })).toHaveText(['1 · Kies', '2 · Bestel', '3 · Geniet']);
    for (const k of await kaarten.all()) {
      await expect(k).toHaveClass(/glass/);
      expect((await k.locator('p').innerText()).length).toBeGreaterThan(20);
    }
    await expect(kaarten.nth(1)).toContainText(`minstens ${site.minBestelTermijnDagen} dagen`);
  });

  test('poederroze reviewsectie met 3 kaarten uit het databestand: sterren, citaat, voornaam, bloemtakken', async ({ page }) => {
    const sectie = page.locator('[data-reviews]');
    await expect(sectie).toHaveCSS('background-color', POEDER);
    const kop = sectie.getByRole('heading', { level: 2 });
    expect((await kop.innerText()).trim()).toBe('WAT KLANTEN ZEGGEN');

    const kaarten = sectie.locator('[data-review]');
    await expect(kaarten).toHaveCount(3);
    expect(reviews).toHaveLength(3);
    for (let i = 0; i < 3; i++) {
      const k = kaarten.nth(i);
      const sterren = k.getByRole('img', { name: '5 op 5 sterren' });
      await expect(sterren).toHaveCount(1);
      await expect(sterren.locator('svg')).toHaveCount(5);
      await expect(sterren).toHaveCSS('color', KARAMEL);
      const citaat = k.locator('blockquote p');
      await expect(citaat).toContainText(reviews[i].tekst);
      await expect(citaat).toHaveCSS('font-style', 'italic');
      expect(await citaat.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^"?Cormorant Garamond/);
      const naam = k.locator('figcaption');
      await expect(naam).toContainText(reviews[i].naam);
      await expect(naam).toHaveCSS('text-transform', 'uppercase');
    }

    const takken = sectie.locator('svg[data-ornament="bloemtak"]');
    await expect(takken).toHaveCount(2);
    const s = await box(sectie);
    const xs = await Promise.all((await takken.all()).map(box));
    expect(xs.some((t) => Math.abs(t.x - s.x) <= 1)).toBe(true);
    expect(xs.some((t) => Math.abs(t.x + t.width - (s.x + s.width)) <= 1)).toBe(true);
  });

  test('375px: reviews-slider met 1 kaart, scroll-snap, bolletjes met naam en aria-current, geen autoplay', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobiel', 'mobiele weergave');
    const rij = page.locator('[data-reviews-rij]');
    await expect(rij).toHaveCSS('scroll-snap-type', 'x mandatory');
    await expect(rij).toHaveCSS('overflow-x', 'auto');
    await rij.scrollIntoViewIfNeeded();

    const r = await box(rij);
    const kaarten = page.locator('[data-review]');
    const k1 = await box(kaarten.nth(0));
    expect(Math.abs(k1.width - r.width)).toBeLessThanOrEqual(1);
    expect((await box(kaarten.nth(1))).x).toBeGreaterThanOrEqual(r.x + r.width - 1);

    const bolletjes = page.locator('[data-reviews-bolletjes] button');
    await expect(bolletjes).toHaveCount(3);
    for (let i = 0; i < 3; i++) await expect(bolletjes.nth(i)).toHaveAccessibleName(`Review ${i + 1} van 3`);
    await expect(bolletjes.nth(0)).toHaveAttribute('aria-current', 'true');
    for (const b of await bolletjes.all()) {
      const bb = await box(b);
      expect(bb.width).toBeGreaterThanOrEqual(44);
      expect(bb.height).toBeGreaterThanOrEqual(44);
    }

    // Geen automatisch afspelen
    await page.waitForTimeout(3000);
    expect(await rij.evaluate((el) => el.scrollLeft)).toBe(0);

    // Klik op bolletje 2 → kaart 2 in beeld
    await bolletjes.nth(1).click();
    await expect(bolletjes.nth(1)).toHaveAttribute('aria-current', 'true');
    await expect(bolletjes.nth(0)).not.toHaveAttribute('aria-current', /.*/);
    await expect.poll(async () => Math.round((await box(kaarten.nth(1))).x - r.x)).toBe(0);

    // Swipen (scrollen in de rij) → bolletje 3 actief
    await rij.evaluate((el) => el.scrollTo({ left: el.clientWidth * 2, behavior: 'instant' as ScrollBehavior }));
    await expect(bolletjes.nth(2)).toHaveAttribute('aria-current', 'true');
  });

  test('daarna Instagram-sectie en nieuwsbrief-band, daarna de footer', async ({ page }) => {
    const volgorde = (await secties(page)).map((s) => s.soort);
    const i = volgorde.indexOf('data-reviews');
    expect(volgorde.slice(i)).toEqual(['data-reviews', 'data-instagram', 'data-nieuwsbrief-band']);
    const naMain = await page.evaluate(() => document.querySelector('main')!.nextElementSibling?.matches('footer.site-footer'));
    expect(naMain).toBe(true);
  });

  test('nieuwsbrief: ongeldig e-mailadres → foutmelding onder het veld (aria-describedby), niets verstuurd', async ({ page }) => {
    await page.addInitScript((url) => ((window as { demiFormulierEindpunt?: string }).demiFormulierEindpunt = url), EINDPUNT);
    let verzoeken = 0;
    await page.route(EINDPUNT, (route) => {
      verzoeken++;
      return route.fulfill({ status: 200, body: '{}' });
    });
    await page.goto('/');

    const veld = band(page).getByLabel('E-mailadres');
    await veld.fill('geen-adres');
    await band(page).getByRole('button', { name: 'Inschrijven' }).click();

    await expect(veld).toHaveAttribute('aria-invalid', 'true');
    const foutId = await band(page).locator('[data-veld]').getAttribute('data-fout-id');
    await expect(veld).toHaveAttribute('aria-describedby', new RegExp(foutId!));
    const fout = page.locator(`#${foutId}`);
    await expect(fout).toContainText('geldig e-mailadres');
    expect((await box(fout)).y).toBeGreaterThan((await box(veld)).y);
    await expect(veld).toBeFocused();
    await page.waitForTimeout(300);
    expect(verzoeken).toBe(0);
    await expect(band(page).locator('[aria-live="polite"]')).toBeEmpty();
  });

  test('nieuwsbrief: geldig e-mailadres → verstuurd via de hulpfunctie en "Bedankt! Je bent ingeschreven."', async ({ page }) => {
    await page.addInitScript((url) => ((window as { demiFormulierEindpunt?: string }).demiFormulierEindpunt = url), EINDPUNT);
    const verstuurd: unknown[] = [];
    await page.route(EINDPUNT, async (route) => {
      verstuurd.push(route.request().postDataJSON());
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await page.goto('/');

    const veld = band(page).getByLabel('E-mailadres');
    await veld.fill('lien@voorbeeld.be');
    await band(page).getByRole('button', { name: 'Inschrijven' }).click();
    await expect(band(page).locator('[aria-live="polite"]')).toHaveText('Bedankt! Je bent ingeschreven.');
    expect(verstuurd).toHaveLength(1);
    expect(verstuurd[0]).toMatchObject({ soort: 'nieuwsbrief', email: 'lien@voorbeeld.be' });
    await expect(veld).not.toHaveAttribute('aria-invalid', /.*/);
  });

  test('nieuwsbrief: fout van het eindpunt → foutmelding en het e-mailadres blijft ingevuld', async ({ page }) => {
    await page.addInitScript((url) => ((window as { demiFormulierEindpunt?: string }).demiFormulierEindpunt = url), EINDPUNT);
    await page.route(EINDPUNT, (route) => route.fulfill({ status: 500, body: 'fout' }));
    await page.goto('/');

    const veld = band(page).getByLabel('E-mailadres');
    await veld.fill('lien@voorbeeld.be');
    await band(page).getByRole('button', { name: 'Inschrijven' }).click();
    await expect(band(page).locator('[aria-live="polite"]')).toHaveText('Er ging iets mis, probeer het later opnieuw.');
    await expect(veld).toHaveValue('lien@voorbeeld.be');
  });

  test('secties wisselen af tussen --c-bg en --c-powder (de Over mij-teaser is een fotoband)', async ({ page }) => {
    const lijst = (await secties(page)).filter((s) => !['data-usp-balk', 'data-over-mij-teaser'].includes(s.soort));
    // Hero en USP-balk vormen samen één blok op --c-bg; transparant = de body (--c-bg).
    const kleuren = lijst.map((s) => (s.kleur === 'rgba(0, 0, 0, 0)' ? BG : s.kleur));
    expect(lijst.map((s) => s.soort)).toEqual([
      'data-hero',
      'data-favorieten',
      'data-stappen',
      'data-reviews',
      'data-instagram',
      'data-nieuwsbrief-band',
    ]);
    expect(kleuren).toEqual([BG, POEDER, BG, POEDER, BG, GROEN]);
    // De teaser: foto tot aan de rand, tekstdeel op --c-bg
    await expect(page.locator('[data-over-mij-teaser]')).toHaveCSS('background-color', BG);
  });

  test('1280px: stappen en reviews in 3 kolommen; 375px: stappen onder elkaar', async ({ page }, testInfo) => {
    const rijen = async (sel: string) =>
      page.locator(sel).evaluateAll((els) => els.map((e) => ({ x: Math.round(e.getBoundingClientRect().left), y: Math.round(e.getBoundingClientRect().top) })));
    const stappen = await rijen('[data-stap]');
    if (testInfo.project.name === 'desktop') {
      expect(new Set(stappen.map((p) => p.y)).size).toBe(1);
      expect(new Set(stappen.map((p) => p.x)).size).toBe(3);
      const rev = await rijen('[data-review]');
      expect(new Set(rev.map((p) => p.y)).size).toBe(1);
      expect(new Set(rev.map((p) => p.x)).size).toBe(3);
      await expect(page.locator('[data-reviews-bolletjes]')).toBeHidden();
    } else {
      expect(new Set(stappen.map((p) => p.x)).size).toBe(1);
      expect(new Set(stappen.map((p) => p.y)).size).toBe(3);
      await expect(page.locator('[data-reviews-bolletjes]')).toBeVisible();
      const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overloop).toBeLessThanOrEqual(0);
    }
  });
});
