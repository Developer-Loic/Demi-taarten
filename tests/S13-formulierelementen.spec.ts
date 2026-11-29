import { test, expect, type Page, type Locator } from '@playwright/test';
import { site } from '../src/config/site';

const FRAMBOOS = 'rgb(158, 74, 90)';
const KERSROOD = 'rgb(163, 48, 47)';
const NUDE = 'rgb(232, 207, 196)';
// S43: veldranden zijn donkerder (--c-nude-veld) voor 3:1 niet-tekstcontrast
const NUDE_VELD = 'rgb(168, 133, 119)';
const SURFACE = 'rgb(255, 251, 249)';
const POEDER = 'rgb(243, 225, 218)';
const PISTACHE = 'rgb(47, 107, 79)';

const formulier = (page: Page) => page.getByTestId('demo-formulier');
const verstuur = (page: Page) => page.getByTestId('demo-verstuur');

/** De tekstvelden, select en textarea van het voorbeeldformulier. */
const velden = (page: Page) => formulier(page).locator('.veld__invoer');

const css = (l: Locator, prop: string) => l.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

/** Datum (yyyy-mm-dd) van vandaag + n dagen, in de tijdzone van de browser. */
const datumOver = (page: Page, dagen: number) =>
  page.evaluate((n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }, dagen);

async function vulGeldigIn(page: Page) {
  const f = formulier(page);
  await f.getByLabel('Naam').fill('Demi Test');
  await f.getByLabel('E-mail').fill('demi@voorbeeld.be');
  await f.getByLabel('Gewenste datum').fill(await datumOver(page, 5));
  await f.getByRole('radio', { name: /Afhalen/ }).check();
  await f.getByRole('checkbox', { name: /voorwaarden/ }).check();
}

test.describe('S13 – formulierelementen', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/stijlgids');
  });

  test('componenten voor tekstveld, e-mail, telefoon, datum, select, textarea, checkbox en keuzekaartjes', async ({
    page,
  }) => {
    const f = formulier(page);
    for (const type of ['text', 'email', 'tel', 'date', 'checkbox', 'radio']) {
      expect(await f.locator(`input[type="${type}"]`).count(), type).toBeGreaterThan(0);
    }
    await expect(f.locator('select')).toHaveCount(1);
    await expect(f.locator('textarea')).toHaveCount(1);
    await expect(f.locator('fieldset.keuzegroep input[type="radio"]')).toHaveCount(2);
    await expect(f.getByRole('group', { name: /Afhalen of leveren/ })).toBeVisible();
  });

  test('elk veld heeft een zichtbaar label boven het veld (Jost 500, 14px), gekoppeld via for/id', async ({ page }) => {
    for (const veld of await velden(page).all()) {
      const id = (await veld.getAttribute('id'))!;
      const label = page.locator(`label[for="${id}"]`);
      await expect(label, id).toHaveCount(1);
      await expect(label, id).toBeVisible();
      const lb = (await label.boundingBox())!;
      const vb = (await veld.boundingBox())!;
      expect(lb.y + lb.height, `${id}: label boven het veld`).toBeLessThanOrEqual(vb.y + 1);
      expect(await css(label, 'font-family')).toMatch(/^"?Jost/);
      expect(await css(label, 'font-weight')).toBe('500');
      expect(await css(label, 'font-size')).toBe('14px');
    }
    // Checkbox: label naast het vakje, ook via for/id.
    const vink = formulier(page).locator('input[type="checkbox"]');
    await expect(page.locator(`label[for="${await vink.getAttribute('id')}"]`)).toBeVisible();
  });

  test('verplichte velden: zichtbaar "*", "(verplicht)" voor schermlezers en het attribuut required', async ({ page }) => {
    const f = formulier(page);
    const verplicht = [
      f.getByRole('textbox', { name: 'Naam (verplicht)', exact: true }),
      f.getByRole('textbox', { name: 'E-mail (verplicht)', exact: true }),
      f.locator('#demo-datum'),
      f.getByRole('checkbox', { name: 'Ik ga akkoord met de algemene voorwaarden (verplicht)' }),
    ];
    await expect(f.locator('#demo-datum')).toHaveAccessibleName('Gewenste datum (verplicht)');
    for (const veld of verplicht) {
      await expect(veld).toHaveAttribute('required', '');
      const id = (await veld.getAttribute('id'))!;
      const ster = page.locator(`label[for="${id}"] .veld__verplicht`);
      await expect(ster).toHaveText('*');
      await expect(ster).toBeVisible();
      await expect(ster).toHaveAttribute('aria-hidden', 'true');
    }
    for (const radio of await f.getByRole('radio').all()) await expect(radio).toHaveAttribute('required', '');
    await expect(f.locator('fieldset legend')).toContainText('(verplicht)');

    // Niet-verplichte velden hebben geen required en geen ster.
    const tel = f.getByLabel('Telefoon');
    await expect(tel).not.toHaveAttribute('required', /.*/);
    await expect(page.locator('label[for="demo-telefoon"] .veld__verplicht')).toHaveCount(0);
  });

  test('velden: --c-surface, rand nude-donker (S43), --r-sm, 48px hoog (textarea hoger), tekst 16px', async ({ page }) => {
    for (const veld of await velden(page).all()) {
      const id = await veld.getAttribute('id');
      expect(await css(veld, 'background-color'), id!).toBe(SURFACE);
      expect(await css(veld, 'border-top-color'), id!).toBe(NUDE_VELD);
      expect(['1px', '1.5px'], id!).toContain(await css(veld, 'border-top-width'));
      expect(await css(veld, 'border-top-left-radius'), id!).toBe('8px');
      expect(await css(veld, 'font-size'), id!).toBe('16px');
      const h = (await veld.boundingBox())!.height;
      if ((await veld.evaluate((el) => el.tagName)) === 'TEXTAREA') expect(h, id!).toBeGreaterThan(48);
      else expect(Math.round(h), id!).toBe(48);
    }
  });

  test('focus: framboos rand met een zachte ring 0 0 0 4px rgba(158,74,90,.15)', async ({ page }) => {
    for (const label of ['Naam', 'Gelegenheid', 'Allergieën of opmerkingen']) {
      const veld = formulier(page).getByLabel(label);
      await veld.focus();
      await expect.poll(() => css(veld, 'border-top-color')).toBe(FRAMBOOS);
      await expect.poll(() => css(veld, 'box-shadow')).toBe('rgba(158, 74, 90, 0.15) 0px 0px 0px 4px');
    }
  });

  test('ongeldig na versturen: kersrode rand, melding eronder (14px, icoon), aria-describedby en aria-invalid', async ({
    page,
  }) => {
    const f = formulier(page);
    await f.getByLabel('E-mail').fill('demi@');
    await verstuur(page).click();

    const naam = f.getByLabel('Naam');
    await expect(naam).toBeFocused(); // eerste ongeldige veld
    for (const [label, melding] of [
      ['Naam', 'Vul je naam in.'],
      ['E-mail', 'Vul een geldig e-mailadres in, bv. naam@voorbeeld.be.'],
      ['Gewenste datum', 'Vul dit veld in.'],
    ] as const) {
      const veld = f.getByLabel(label);
      await expect(veld).toHaveAttribute('aria-invalid', 'true');
      await expect.poll(() => css(veld, 'border-top-color')).toBe(KERSROOD);
      const ids = ((await veld.getAttribute('aria-describedby')) ?? '').split(' ');
      const fout = page.locator(`#${ids[ids.length - 1]}`);
      await expect(fout).toHaveText(melding);
      await expect(veld).toHaveAccessibleDescription(new RegExp(melding.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      expect(await css(fout, 'font-size')).toBe('14px');
      expect(await css(fout, 'color')).toBe(KERSROOD);
      await expect(fout.locator('svg')).toHaveAttribute('aria-hidden', 'true');
      // Melding staat onder het veld.
      expect((await fout.boundingBox())!.y).toBeGreaterThan((await veld.boundingBox())!.y);
    }
    // Keuzekaartjes en checkbox.
    for (const radio of await f.getByRole('radio').all()) await expect(radio).toHaveAttribute('aria-invalid', 'true');
    await expect(f.locator('fieldset [data-veld-fout]')).toHaveText('Maak een keuze.');
    await expect(f.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
    // Niet-verplichte, lege velden zijn niet ongeldig.
    await expect(f.getByLabel('Telefoon')).not.toHaveAttribute('aria-invalid', /.*/);

    // Na verbeteren verdwijnt de melding.
    await naam.fill('Demi');
    await expect(naam).not.toHaveAttribute('aria-invalid', /.*/);
    await expect(page.locator('#demo-naam-fout')).toHaveCount(0);
    expect(await naam.getAttribute('aria-describedby')).toBeNull();
    // Hulptekst blijft gekoppeld.
    await f.getByLabel('Gewenste datum').fill(await datumOver(page, 5));
    await expect(f.getByLabel('Gewenste datum')).toHaveAttribute('aria-describedby', 'demo-datum-hulp');
  });

  test('een datum vóór de minimale termijn geeft een foutmelding', async ({ page }) => {
    const datum = formulier(page).getByLabel('Gewenste datum');
    const min = await datumOver(page, site.minBestelTermijnDagen);
    await expect(datum).toHaveAttribute('min', min);
    await datum.fill(await datumOver(page, 1));
    await verstuur(page).click();
    const [j, m, d] = min.split('-');
    await expect(page.locator('#demo-datum-fout')).toHaveText(`Kies een datum vanaf ${d}/${m}/${j}.`);
  });

  test('foutvoorbeeld op de stijlgids staat er ook zonder versturen', async ({ page }) => {
    const veld = page.getByTestId('fout-voorbeeld').getByRole('textbox');
    await expect(veld).toHaveAttribute('aria-invalid', 'true');
    await expect(veld).toHaveAttribute('aria-describedby', 'voorbeeld-email-fout-fout');
    await expect(page.locator('#voorbeeld-email-fout-fout')).toBeVisible();
    expect(await css(veld, 'border-top-color')).toBe(KERSROOD);
  });

  test('keuzekaartjes: echte radioknoppen met pijltjestoetsen; gekozen = framboos rand, poederroze, vinkje', async ({
    page,
  }) => {
    const f = formulier(page);
    const afhalen = f.getByRole('radio', { name: /Afhalen/ });
    const leveren = f.getByRole('radio', { name: /Leveren/ });
    await afhalen.check();
    await expect(afhalen).toBeChecked();
    await expect(afhalen).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(leveren).toBeChecked();
    await expect(leveren).toBeFocused();
    await expect(afhalen).not.toBeChecked();

    const kaart = page.locator('label.keuzekaart[for="demo-levering-leveren"]');
    await expect.poll(() => css(kaart, 'border-top-color')).toBe(FRAMBOOS);
    await expect.poll(() => css(kaart, 'background-color')).toBe(POEDER);
    const vinkje = kaart.locator('.keuzekaart__vinkje');
    await expect.poll(() => css(vinkje, 'background-color')).toBe(FRAMBOOS);
    await expect(vinkje.locator('svg')).toBeVisible();
    // Niet-gekozen kaartje: nude rand, geen gevuld vinkje (muis weg, anders telt :hover).
    await page.mouse.move(0, 0);
    const ander = page.locator('label.keuzekaart[for="demo-levering-afhalen"]');
    await expect.poll(() => css(ander, 'border-top-color')).toBe(NUDE);
    expect(await css(ander.locator('.keuzekaart__vinkje'), 'background-color')).toBe('rgba(0, 0, 0, 0)');

    // Toetsenbordfocus is zichtbaar op het kaartje.
    expect(await css(kaart, 'outline-style')).toBe('solid');
  });

  test('succesmelding: glas-kaart, pistache-groene tekst, strikje, role="status"', async ({ page }) => {
    const melding = page.getByTestId('succes-voorbeeld').getByRole('status');
    await expect(melding).toBeVisible();
    await expect(melding).toHaveClass(/glass/);
    expect(await css(melding, 'backdrop-filter')).toContain('blur(12px)');
    expect(await css(melding, 'color')).toBe(PISTACHE);
    expect(await css(melding.locator('.succesmelding__titel'), 'color')).toBe(PISTACHE);
    await expect(melding.locator('svg.icoon--strikje')).toHaveAttribute('aria-hidden', 'true');
  });

  test('voorbeeldformulier: geldig ingevuld → succesmelding verschijnt', async ({ page }) => {
    const succes = page.locator('#demo-succes');
    await expect(succes).toBeHidden();
    await vulGeldigIn(page);
    await verstuur(page).click();
    await expect(succes).toBeVisible();
    await expect(succes).toHaveAttribute('role', 'status');
    await expect(formulier(page).locator('[aria-invalid="true"]')).toHaveCount(0);
  });

  test('verstuur-hulpfunctie: POST naar het eindpunt geeft succes (200) of fout (500)', async ({ page }) => {
    const verzoeken: { methode: string; body: any; type: string | null }[] = [];
    let status = 200;
    await page.route('https://formulier.test/**', async (route) => {
      const req = route.request();
      verzoeken.push({ methode: req.method(), body: req.postDataJSON(), type: req.headers()['content-type'] ?? null });
      await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify({ ok: status === 200 }) });
    });

    const roepOp = () =>
      page.evaluate(() =>
        (window as any).demiVerstuurFormulier(
          'contact',
          { naam: 'Demi Test', email: 'demi@voorbeeld.be', bericht: 'Hallo!' },
          { eindpunt: 'https://formulier.test/demi' },
        ),
      );

    const goed = await roepOp();
    expect(goed).toEqual({ ok: true, via: 'post', status: 200 });
    expect(verzoeken[0].methode).toBe('POST');
    expect(verzoeken[0].type).toContain('application/json');
    expect(verzoeken[0].body).toMatchObject({ soort: 'contact', naam: 'Demi Test', email: 'demi@voorbeeld.be', bericht: 'Hallo!' });

    status = 500;
    const fout = await roepOp();
    expect(fout.ok).toBe(false);
    expect(fout.via).toBe('post');
    expect(fout.status).toBe(500);
    expect(fout.fout).toMatch(/ging iets mis/);
  });

  test('verstuur-hulpfunctie: leeg eindpunt in de instellingen → mailto naar het e-mailadres met onderwerp en gegevens', async ({
    page,
  }) => {
    expect(site.formulierEindpunt).toBe('');
    const verzoeken: string[] = [];
    page.on('request', (r) => {
      if (r.method() === 'POST') verzoeken.push(r.url());
    });
    const { resultaat, geopend } = await page.evaluate(async () => {
      let geopend = '';
      const resultaat = await (window as any).demiVerstuurFormulier(
        'bestelling',
        { naam: 'Demi Test', levering: 'afhalen', producten: ['Brookies', 'Cupcakes'] },
        { openMailto: (url: string) => (geopend = url) },
      );
      return { resultaat, geopend };
    });
    expect(resultaat.ok).toBe(true);
    expect(resultaat.via).toBe('mailto');
    expect(geopend).toBe(resultaat.url);
    expect(geopend.startsWith(`mailto:${site.contact.email}?subject=`)).toBe(true);
    const params = new URLSearchParams(geopend.split('?')[1]);
    expect(params.get('subject')).toBe('Nieuwe bestelling – Demi-taarten');
    const body = params.get('body')!;
    expect(body).toContain('naam: Demi Test');
    expect(body).toContain('levering: afhalen');
    expect(body).toContain('producten: Brookies, Cupcakes');
    expect(verzoeken).toEqual([]);
  });

  test('375px: velden volle breedte; tekst ≥ 16px (geen zoom op iOS)', async ({ page }, testInfo) => {
    const f = formulier(page);
    const container = (await page.getByTestId('sg-formulieren').locator('.container--narrow').boundingBox())!;
    const pad = testInfo.project.name === 'mobiel' ? 20 : 40;
    for (const veld of await velden(page).all()) {
      expect(parseFloat(await css(veld, 'font-size'))).toBeGreaterThanOrEqual(16);
      if (testInfo.project.name === 'mobiel') {
        const b = (await veld.boundingBox())!;
        expect(Math.abs(b.width - (container.width - 2 * pad))).toBeLessThanOrEqual(1);
      }
    }
    if (testInfo.project.name === 'mobiel') {
      const meta = await page.locator('meta[name="viewport"]').getAttribute('content');
      expect(meta).not.toMatch(/maximum-scale|user-scalable=no/);
    }
    const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overloop).toBeLessThanOrEqual(0);
    await expect(f).toBeVisible();
  });
});
