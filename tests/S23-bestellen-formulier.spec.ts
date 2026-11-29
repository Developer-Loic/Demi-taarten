import { test, expect, type Page } from '@playwright/test';
import { site } from '../src/config/site';
import { STANDAARD_MANDJE, zetMandje } from './hulp/mandje';
import { form, isoDatum, vulGeldigIn, zetEindpunt } from './hulp/bestellen';

const legenden = (page: Page) =>
  form(page).locator('fieldset > legend').evaluateAll((els) => els.map((e) => e.textContent!.trim()));

test.describe('S23 – Bestellen: formulier met gegevens, afhalen/leveren en datum', () => {
  test.beforeEach(async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    await page.goto('/bestellen');
  });

  test('h1 "Bestellen" en voortgang: Mandje afgevinkt, Gegevens actief (aria-current="step"), Bevestiging', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bestellen');
    const stappen = page.locator('[data-voortgang] > li');
    await expect(stappen).toHaveCount(3);
    await expect(stappen.locator('.voortgang__naam')).toHaveText(['Mandje', 'Gegevens', 'Bevestiging']);
    await expect(stappen.nth(0)).toHaveClass(/is-klaar/);
    await expect(stappen.nth(0).locator('.icoon--vinkje')).toBeVisible();
    await expect(stappen.nth(0).locator('.voortgang__klaar')).toBeVisible();
    await expect(stappen.nth(0).locator('.voortgang__klaar')).toHaveText('(afgerond)');
    await expect(stappen.nth(1)).toHaveAttribute('aria-current', 'step');
    await expect(stappen.nth(2)).not.toHaveAttribute('aria-current', /.*/);
    await expect(page.locator('[data-voortgang] [aria-current="step"]')).toHaveCount(1);
  });

  test('groepen met fieldset + legend en alle gevraagde velden', async ({ page }) => {
    const l = await legenden(page);
    for (const g of ['Jouw gegevens', 'Afhalen of leveren', 'Datum', 'Gelegenheid & wensen']) expect(l).toContain(g);

    const f = form(page);
    for (const naam of ['Naam (verplicht)', 'Telefoon (verplicht)', 'E-mail (verplicht)', 'Tekst op de taart', 'Allergieën/opmerkingen']) {
      await expect(f.getByRole('textbox', { name: naam, exact: true })).toBeVisible();
    }
    await expect(f.getByRole('radio', { name: /Afhalen/ })).toBeChecked();
    await expect(f.getByRole('radio', { name: /Leveren/ })).not.toBeChecked();
    await expect(f.getByLabel(/Gewenste datum/)).toHaveAttribute('required', '');

    const tijdslot = f.getByRole('combobox', { name: 'Tijdslot' });
    expect(await tijdslot.locator('option').count()).toBeGreaterThan(2);
    const gelegenheid = f.getByRole('combobox', { name: 'Gelegenheid' });
    await expect(gelegenheid.locator('option:not([value=""])')).toHaveText([
      'Verjaardag',
      'Huwelijk',
      'Babyshower/doop',
      'Communie/lentefeest',
      'Andere',
    ]);

    const akkoord = f.getByRole('checkbox', { name: 'Ik ga akkoord met de algemene voorwaarden (verplicht)' });
    await expect(akkoord).toHaveAttribute('required', '');
    await expect(f.locator('.vinkvak').getByRole('link', { name: 'algemene voorwaarden' })).toHaveAttribute('href', '/voorwaarden');

    const knop = f.getByRole('button', { name: 'Verstuur bestelling' });
    await expect(knop).toHaveClass(/knop--primair/);
    await expect(knop).toHaveClass(/knop--vol/);
  });

  test('velden gebruiken de S13-componenten met juiste type en autocomplete', async ({ page }) => {
    const f = form(page);
    const verwacht: [string, string, string][] = [
      ['naam', 'text', 'name'],
      ['telefoon', 'tel', 'tel'],
      ['email', 'email', 'email'],
      ['straat', 'text', 'street-address'],
      ['postcode', 'text', 'postal-code'],
      ['gemeente', 'text', 'address-level2'],
      ['datum', 'date', ''],
    ];
    for (const [naam, type, ac] of verwacht) {
      const veld = f.locator(`input[name="${naam}"]`);
      await expect(veld).toHaveAttribute('type', type);
      await expect(veld).toHaveClass(/veld__invoer/);
      if (ac) await expect(veld).toHaveAttribute('autocomplete', ac);
    }
  });

  test('"Leveren" toont verplichte adresvelden en de melding; "Afhalen" verbergt ze weer', async ({ page }) => {
    const f = form(page);
    const adres = ['Straat + nummer (verplicht)', 'Postcode (verplicht)', 'Gemeente (verplicht)'];
    for (const n of adres) await expect(f.getByRole('textbox', { name: n })).toBeHidden();

    await f.getByRole('radio', { name: /Leveren/ }).check();
    for (const n of adres) {
      const veld = f.getByRole('textbox', { name: n });
      await expect(veld).toBeVisible();
      await expect(veld).toHaveAttribute('required', '');
      await expect(veld).toBeEnabled();
    }
    await expect(f).toContainText('Leveringskost: n.t.b., Demi laat dit weten bij de bevestiging.');

    await f.getByRole('radio', { name: /Afhalen/ }).check();
    for (const n of adres) await expect(f.getByRole('textbox', { name: n })).toBeHidden();
    await expect(f.locator('input[name="straat"]')).toBeDisabled();

    // Afhalen + geldig: de adresvelden blokkeren het versturen niet.
    await zetEindpunt(page);
    await vulGeldigIn(page);
    await f.getByRole('button', { name: 'Verstuur bestelling' }).click();
    await expect(f.locator('[aria-invalid="true"]')).toHaveCount(0);
  });

  test('datumveld: type date, min = vandaag + termijn, label vermeldt de termijn', async ({ page }) => {
    const datum = form(page).getByLabel(/Gewenste datum/);
    await expect(datum).toHaveAttribute('type', 'date');
    await expect(datum).toHaveAttribute('min', isoDatum(site.minBestelTermijnDagen));
    await expect(form(page).locator('label[for="datum"]')).toContainText(`(min. ${site.minBestelTermijnDagen} dagen op voorhand)`);
  });

  test('leeg versturen: niets verstuurd, foutmeldingen, focus op eerste fout, samenvatting bovenaan', async ({ page }) => {
    let verzoeken = 0;
    await page.route('https://formulier.test/**', (r) => {
      verzoeken++;
      return r.fulfill({ status: 200, body: '{}' });
    });
    await page.evaluate(() => {
      (window as unknown as { demiFormulierEindpunt: string }).demiFormulierEindpunt = 'https://formulier.test/b';
    });
    const f = form(page);
    await f.getByRole('button', { name: 'Verstuur bestelling' }).click();

    const samenvatting = page.locator('[data-foutsamenvatting]');
    await expect(samenvatting).toBeVisible();
    await expect(samenvatting).toHaveText('Controleer de gemarkeerde velden');
    await expect(samenvatting).toHaveAttribute('role', 'alert');
    const s = (await samenvatting.boundingBox())!;
    const eersteVeld = (await f.getByLabel('Naam').boundingBox())!;
    expect(s.y).toBeLessThan(eersteVeld.y);

    await expect(f.getByLabel('Naam')).toBeFocused();
    for (const veld of ['naam', 'telefoon', 'email', 'datum', 'voorwaarden']) {
      await expect(f.locator(`[name="${veld}"]`)).toHaveAttribute('aria-invalid', 'true');
    }
    await expect(f.locator('#naam-fout')).toContainText('Vul je naam in.');
    expect(verzoeken).toBe(0);
  });

  test('ongeldig e-mailadres, datum te vroeg en geen vinkje geven elk een fout', async ({ page }) => {
    const f = form(page);
    await vulGeldigIn(page);
    await f.getByLabel('E-mail').fill('lien@');
    await f.getByLabel(/Gewenste datum/).fill(isoDatum(1));
    await f.getByRole('checkbox', { name: /algemene voorwaarden/ }).uncheck();
    await f.getByRole('button', { name: 'Verstuur bestelling' }).click();

    await expect(f.getByLabel('E-mail')).toBeFocused();
    await expect(f.locator('#email-fout')).toContainText('geldig e-mailadres');
    await expect(f.locator('#datum-fout')).toContainText('Kies een datum vanaf');
    await expect(f.locator('#voorwaarden-fout')).toBeVisible();
    await expect(page.locator('[data-foutsamenvatting]')).toBeVisible();
    await expect(page.locator('[data-bevestiging]')).toBeHidden();
  });

  test('Belgische telefoonnummers worden aanvaard, onzin niet', async ({ page }) => {
    const tel = form(page).getByLabel('Telefoon');
    for (const nr of ['0470 12 34 56', '+32 470 12 34 56', '050 12 34 56', '0470123456', '+32470123456']) {
      await tel.fill(nr);
      expect(await tel.evaluate((el: HTMLInputElement) => el.checkValidity()), nr).toBe(true);
    }
    for (const nr of ['12345', 'abc', '0470 12']) {
      await tel.fill(nr);
      expect(await tel.evaluate((el: HTMLInputElement) => el.checkValidity()), nr).toBe(false);
    }
  });

  test('glas-kaart "Hoe gaat het verder?" met 3 stappen onder het formulier', async ({ page }) => {
    const kaart = page.locator('[data-verder]');
    await expect(kaart).toHaveClass(/glass/);
    await expect(kaart.getByRole('heading', { level: 2 })).toHaveText('Hoe gaat het verder?');
    const stappen = kaart.locator('li');
    await expect(stappen).toHaveCount(3);
    await expect(stappen.nth(0)).toContainText('Bevestiging per mail');
    await expect(stappen.nth(1)).toContainText('Betaling');
    await expect(stappen.nth(1)).toContainText('niet online');
    await expect(stappen.nth(2)).toContainText('Afhalen of levering');
    const k = (await kaart.boundingBox())!;
    const knop = (await form(page).getByRole('button', { name: 'Verstuur bestelling' }).boundingBox())!;
    expect(k.y).toBeGreaterThan(knop.y + knop.height);
  });

  test('indeling: desktop Naam/Telefoon en Datum/Tijdslot naast elkaar; mobiel één kolom, knop volle breedte', async ({ page }, info) => {
    const f = form(page);
    const box = async (label: string | RegExp) => (await f.getByLabel(label).boundingBox())!;
    const [naam, tel, datum, slot] = [await box('Naam'), await box('Telefoon'), await box(/Gewenste datum/), await box('Tijdslot')];
    const knop = (await f.getByRole('button', { name: 'Verstuur bestelling' }).boundingBox())!;
    const velden = (await f.locator('.bestellen__velden').boundingBox())!;
    if (info.project.name === 'desktop') {
      expect(Math.abs(naam.y - tel.y)).toBeLessThan(2);
      expect(tel.x).toBeGreaterThan(naam.x + naam.width);
      expect(Math.abs(datum.y - slot.y)).toBeLessThan(2);
      expect(slot.x).toBeGreaterThan(datum.x + datum.width);
    } else {
      expect(tel.y).toBeGreaterThan(naam.y + naam.height);
      expect(slot.y).toBeGreaterThan(datum.y + datum.height);
      expect(Math.abs(naam.width - velden.width)).toBeLessThan(2);
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(scroll).toBeLessThanOrEqual(0);
    }
    expect(Math.abs(knop.width - velden.width)).toBeLessThan(2);
  });
});
