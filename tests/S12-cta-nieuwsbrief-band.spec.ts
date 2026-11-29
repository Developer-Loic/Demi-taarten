import { test, expect, type Page, type Locator } from '@playwright/test';

const GROEN = 'rgb(31, 61, 54)';
const CREME = 'rgb(251, 244, 241)';
const LICHTROZE = 'rgb(227, 169, 176)';
const FRAMBOOS = 'rgb(158, 74, 90)';

const ctaStandaard = (page: Page) => page.getByTestId('cta-standaard').locator('section[data-cta-band]');
const ctaEigen = (page: Page) => page.getByTestId('cta-eigen').locator('section[data-cta-band]');
const nieuwsbrief = (page: Page) => page.getByTestId('nieuwsbrief').locator('section[data-nieuwsbrief-band]');

const box = async (l: Locator) => (await l.boundingBox())!;

test.describe('S12 – CTA- en nieuwsbrief-band', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/stijlgids');
  });

  test('CtaBand: groen vlak volle breedte, titel met accentwoord in lichtroze, donker-omgekeerde knop naar /bestellen', async ({
    page,
  }) => {
    const band = ctaStandaard(page);
    await expect(band).toHaveCSS('background-color', GROEN);
    const b = await box(band);
    expect(b.x).toBe(0);
    expect(b.width).toBe(page.viewportSize()!.width);

    const titel = band.getByRole('heading', { level: 2 });
    await expect(titel).toHaveText('Iets speciaals in gedachten?');
    await expect(titel).toHaveCSS('color', CREME);
    const accent = titel.locator('.script');
    await expect(accent).toHaveText('gedachten');
    await expect(accent).toHaveCSS('color', LICHTROZE);

    const knop = band.getByRole('link', { name: 'Bestel op maat' });
    await expect(knop).toHaveAttribute('href', '/bestellen');
    await expect(knop).toHaveCSS('background-color', CREME);
    await expect(knop).toHaveCSS('color', GROEN);
  });

  test('CtaBand: titel, knoptekst en link zijn instelbaar', async ({ page }) => {
    const band = ctaEigen(page);
    await expect(band.getByRole('heading', { level: 2 })).toHaveText('Zin in iets zoets?');
    await expect(band.locator('.script')).toHaveText('zoets');
    await expect(band.getByRole('link', { name: 'Bekijk het aanbod' })).toHaveAttribute('href', '/aanbod');
  });

  test('NieuwsbriefBand: groen, titel ZOETE UPDATES (crème Cormorant kapitalen), tekst, e-mailveld met label en framboos knop', async ({
    page,
  }) => {
    const band = nieuwsbrief(page);
    await expect(band).toHaveCSS('background-color', GROEN);
    const titel = band.getByRole('heading', { level: 2, name: /zoete updates/i });
    expect(await titel.innerText()).toBe('ZOETE UPDATES');
    await expect(titel).toHaveCSS('color', CREME);
    expect(await titel.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^"?Cormorant Garamond/);
    await expect(band).toContainText('Nieuwe smaken · seizoensspecials · acties');

    const veld = band.getByLabel('E-mailadres');
    await expect(veld).toBeVisible();
    const label = band.locator(`label[for="${await veld.getAttribute('id')}"]`);
    await expect(label).toHaveCount(1);

    const knop = band.getByRole('button', { name: 'Inschrijven' });
    await expect(knop).toHaveCSS('background-color', FRAMBOOS);
    await expect(knop).toHaveCSS('color', CREME);
  });

  test('e-mailveld: type email, autocomplete email, crème achtergrond; knop type submit binnen een <form>', async ({
    page,
  }) => {
    const band = nieuwsbrief(page);
    const veld = band.getByLabel('E-mailadres');
    await expect(veld).toHaveAttribute('type', 'email');
    await expect(veld).toHaveAttribute('autocomplete', 'email');
    await expect(veld).toHaveCSS('background-color', CREME);
    expect(parseFloat(await veld.evaluate((el) => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);

    const knop = band.getByRole('button', { name: 'Inschrijven' });
    await expect(knop).toHaveAttribute('type', 'submit');
    expect(await knop.evaluate((el) => !!el.closest('form'))).toBe(true);
    expect(await veld.evaluate((el) => !!el.closest('form'))).toBe(true);

    // Versturen (volgt in S16) zet het e-mailadres niet in de URL.
    const url = page.url();
    await veld.fill('test@voorbeeld.be');
    await knop.click();
    await page.waitForTimeout(200);
    expect(page.url()).toBe(url);
  });

  test('de band heeft een leeg aria-live="polite"-gebied voor meldingen', async ({ page }) => {
    const live = nieuwsbrief(page).locator('[aria-live="polite"]');
    await expect(live).toHaveCount(1);
    await expect(live).toBeEmpty();
  });

  test('beide banden hebben bloemtakken in lichtroze (lage opacity) in de hoeken, aria-hidden', async ({ page }) => {
    for (const band of [ctaStandaard(page), nieuwsbrief(page)]) {
      const takken = band.locator('svg[data-ornament="bloemtak"]');
      await expect(takken).toHaveCount(2);
      const b = await box(band);
      const hoeken = [];
      for (const tak of await takken.all()) {
        await expect(tak).toHaveAttribute('aria-hidden', 'true');
        await expect(tak).toHaveCSS('color', LICHTROZE);
        expect(Number(await tak.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThanOrEqual(0.4);
        const t = await box(tak);
        const links = Math.abs(t.x - b.x) <= 1;
        const rechts = Math.abs(t.x + t.width - (b.x + b.width)) <= 1;
        const boven = Math.abs(t.y - b.y) <= 1;
        const onder = Math.abs(t.y + t.height - (b.y + b.height)) <= 1;
        expect((links || rechts) && (boven || onder)).toBe(true);
        hoeken.push(`${links ? 'l' : 'r'}${boven ? 'b' : 'o'}`);
      }
      expect(new Set(hoeken).size).toBe(2);
    }
  });

  test('alle tekst op groen is crème of lichtroze', async ({ page }) => {
    for (const band of [ctaStandaard(page), ctaEigen(page), nieuwsbrief(page)]) {
      const kleuren = await band.evaluate((sectie) => {
        const uit: string[] = [];
        const lopen = document.createTreeWalker(sectie, NodeFilter.SHOW_TEXT);
        while (lopen.nextNode()) {
          const tekst = lopen.currentNode as Text;
          const el = tekst.parentElement!;
          if (!tekst.textContent!.trim()) continue;
          // Knoppen en het invoerveld hebben hun eigen (crème of framboos) vlak.
          if (el.closest('.knop, input, .visually-hidden')) continue;
          uit.push(getComputedStyle(el).color);
        }
        return uit;
      });
      expect(kleuren.length).toBeGreaterThan(0);
      for (const k of kleuren) expect([CREME, LICHTROZE]).toContain(k);
    }
  });

  test('1280px: titel links, knop/veld rechts; 375px: onder elkaar, knop en veld volle breedte', async ({
    page,
  }, testInfo) => {
    const cta = ctaStandaard(page);
    const ctaTitel = await box(cta.getByRole('heading'));
    const ctaKnop = await box(cta.getByRole('link', { name: 'Bestel op maat' }));
    const nb = nieuwsbrief(page);
    const nbTitel = await box(nb.getByRole('heading'));
    const veld = await box(nb.getByLabel('E-mailadres'));
    const knop = await box(nb.getByRole('button', { name: 'Inschrijven' }));
    const container = await box(cta.locator('.container'));
    const binnenBreedte = container.width - (testInfo.project.name === 'desktop' ? 80 : 40);

    if (testInfo.project.name === 'desktop') {
      expect(ctaTitel.x + ctaTitel.width).toBeLessThan(ctaKnop.x);
      expect(Math.abs(ctaTitel.y + ctaTitel.height / 2 - (ctaKnop.y + ctaKnop.height / 2))).toBeLessThan(30);
      expect(nbTitel.x + nbTitel.width).toBeLessThan(veld.x);
      expect(veld.x + veld.width).toBeLessThanOrEqual(knop.x + 1);
      expect(Math.abs(veld.y - knop.y)).toBeLessThanOrEqual(1);
    } else {
      expect(ctaKnop.y).toBeGreaterThan(ctaTitel.y + ctaTitel.height);
      expect(Math.abs(ctaKnop.width - binnenBreedte)).toBeLessThanOrEqual(1);
      expect(veld.y).toBeGreaterThan(nbTitel.y + nbTitel.height);
      expect(knop.y).toBeGreaterThanOrEqual(veld.y + veld.height);
      expect(Math.abs(veld.width - binnenBreedte)).toBeLessThanOrEqual(1);
      expect(Math.abs(knop.width - binnenBreedte)).toBeLessThanOrEqual(1);
    }
    const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overloop).toBeLessThanOrEqual(0);
  });
});
