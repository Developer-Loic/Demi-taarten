import { test, expect, type Page } from '@playwright/test';
import { site } from '../src/config/site';
import { MANDJE_SLEUTEL, STANDAARD_MANDJE, leesMandjeOpslag, normaal, zetMandje } from './hulp/mandje';
import { form, isoDatum, vangMailto, vulGeldigIn, zetEindpunt } from './hulp/bestellen';

const knop = (page: Page) => form(page).getByRole('button', { name: /Verstuur bestelling|Bezig met versturen/ });
const bevestiging = (page: Page) => page.locator('[data-bevestiging]');

test.describe('S25 – Bestellen: versturen en bevestiging', () => {
  test('een geldig formulier wordt verstuurd met velden, items, opmerking en totaal', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE, 'Zonder kaarsjes');
    const eindpunt = await zetEindpunt(page);
    const verzoeken: Record<string, unknown>[] = [];
    await page.route(eindpunt, (r) => {
      verzoeken.push(r.request().postDataJSON());
      return r.fulfill({ status: 200, body: '{}' });
    });
    await page.goto('/bestellen');
    await vulGeldigIn(page);
    await form(page).getByRole('radio', { name: /Leveren/ }).check();
    await form(page).getByLabel('Straat + nummer').fill('Kerkstraat 5');
    await form(page).getByLabel('Postcode').fill('9000');
    await form(page).getByLabel('Gemeente').fill('Gent');
    await form(page).getByLabel('Gelegenheid').selectOption({ label: 'Verjaardag' });
    await form(page).getByLabel('Tekst op de taart').fill('Proficiat Lien!');
    await knop(page).click();
    await expect(bevestiging(page)).toBeVisible();

    expect(verzoeken).toHaveLength(1);
    const v = verzoeken[0];
    expect(v).toMatchObject({
      soort: 'bestelling',
      onderwerp: 'Bestelling via de website – Lien Peeters',
      naam: 'Lien Peeters',
      telefoon: '0470 12 34 56',
      email: 'lien@voorbeeld.be',
      levering: 'Leveren',
      adres: 'Kerkstraat 5, 9000 Gent',
      datum: isoDatum(5).split('-').reverse().join('/'),
      tijdslot: 'Middag (12:00 – 14:00)',
      gelegenheid: 'Verjaardag',
      tekstOpTaart: 'Proficiat Lien!',
      opmerking: 'Zonder kaarsjes',
      voorwaarden: 'akkoord',
    });
    expect((v.producten as string[]).map(normaal)).toEqual([
      '1× Framboos-pistache cake (vanaf € 32 per stuk)',
      '1× Klassieke brookies (vanaf € 24 per stuk)',
    ]);
    expect(normaal(v.totaal as string)).toBe('vanaf € 56');
  });

  test('zonder mandje gaat de beschrijving "op maat" mee', async ({ page }) => {
    const eindpunt = await zetEindpunt(page);
    const verzoeken: Record<string, unknown>[] = [];
    await page.route(eindpunt, (r) => {
      verzoeken.push(r.request().postDataJSON());
      return r.fulfill({ status: 200, body: '{}' });
    });
    await page.goto('/bestellen');
    await page.locator('#wens').fill('Verjaardagstaart met aardbeien voor 12 personen');
    await vulGeldigIn(page);
    await knop(page).click();
    await expect(bevestiging(page)).toBeVisible();
    expect(verzoeken[0].opMaat).toBe('Verjaardagstaart met aardbeien voor 12 personen');
    expect(verzoeken[0].totaal).toBe('n.t.b. (op maat)');
    await expect(bevestiging(page)).toContainText('Op maat: Verjaardagstaart met aardbeien voor 12 personen');
  });

  test('tijdens het versturen is de knop uitgeschakeld met "Bezig met versturen…"; geen dubbele verzending', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    const eindpunt = await zetEindpunt(page);
    let verzoeken = 0;
    let laatGaan!: () => void;
    const wacht = new Promise<void>((r) => (laatGaan = r));
    await page.route(eindpunt, async (r) => {
      verzoeken++;
      await wacht;
      await r.fulfill({ status: 200, body: '{}' });
    });
    await page.goto('/bestellen');
    await vulGeldigIn(page);
    await knop(page).click();
    await expect(knop(page)).toBeDisabled();
    await expect(knop(page)).toHaveText('Bezig met versturen…');
    await form(page).evaluate((f: HTMLFormElement) => f.requestSubmit());
    laatGaan();
    await expect(bevestiging(page)).toBeVisible();
    expect(verzoeken).toBe(1);
  });

  test('succes (200): bevestigingsstaat met stap 3 actief, strikje, titel, samenvatting, tekst en knop naar home', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    const eindpunt = await zetEindpunt(page);
    await page.route(eindpunt, (r) => r.fulfill({ status: 200, body: '{}' }));
    await page.goto('/bestellen');
    await vulGeldigIn(page);
    await knop(page).click();

    const b = bevestiging(page);
    await expect(b).toBeVisible();
    await expect(form(page)).toBeHidden();
    await expect(page.locator('[data-stap="bevestiging"]')).toHaveAttribute('aria-current', 'step');
    await expect(page.locator('[data-stap="gegevens"]')).toHaveClass(/is-klaar/);

    const strik = b.locator('[data-strik-tekening]');
    await expect(strik).toBeVisible();
    const anim = await strik.locator('path').first().evaluate((el) => {
      const s = getComputedStyle(el);
      return { naam: s.animationName, duur: s.animationDuration };
    });
    expect(anim.naam).toBe('strik-tekenen');
    expect(anim.duur).toBe('0.9s');

    const titel = b.getByRole('heading', { name: 'Bedankt! Je bestelling is goed ontvangen' });
    await expect(titel.locator('.script')).toHaveText('goed ontvangen');
    const sam = normaal(await b.locator('[data-bevestiging-samenvatting]').textContent());
    expect(sam).toContain('1× Framboos-pistache cake, 1× Klassieke brookies');
    expect(sam).toContain(isoDatum(5).split('-').reverse().join('/'));
    expect(sam).toContain('Afhalen');
    await expect(b).toContainText(
      'Demi bevestigt je bestelling zo snel mogelijk per mail. De betaling volgt na die bevestiging.',
    );
    const terug = b.getByRole('link', { name: 'Terug naar home' });
    await expect(terug).toHaveAttribute('href', '/');
    await expect(terug).toHaveClass(/knop--secundair/);
  });

  test('na succes is het mandje leeg en is de teller-badge weg', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE, 'Opmerking');
    const eindpunt = await zetEindpunt(page);
    await page.route(eindpunt, (r) => r.fulfill({ status: 200, body: '{}' }));
    await page.goto('/bestellen');
    await expect(page.locator('header [data-mandje-teller]')).toHaveText('2');
    await vulGeldigIn(page);
    await knop(page).click();
    await expect(bevestiging(page)).toBeVisible();
    expect(await page.evaluate((s) => localStorage.getItem(s), MANDJE_SLEUTEL)).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem('demi-mandje-opmerking'))).toBeNull();
    await expect(page.locator('header [data-mandje-teller]')).toBeHidden();
  });

  test('de bevestiging krijgt de focus (titel tabindex -1) en heeft role="status"', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    const eindpunt = await zetEindpunt(page);
    await page.route(eindpunt, (r) => r.fulfill({ status: 200, body: '{}' }));
    await page.goto('/bestellen');
    await vulGeldigIn(page);
    await knop(page).click();
    await expect(bevestiging(page)).toHaveAttribute('role', 'status');
    const titel = page.locator('#bevestiging-titel');
    await expect(titel).toHaveAttribute('tabindex', '-1');
    await expect(titel).toBeFocused();
  });

  for (const soort of ['500', 'netwerk'] as const) {
    test(`fout (${soort}): formulier blijft ingevuld, mandje blijft, foutmelding met mailto-link`, async ({ page }) => {
      await zetMandje(page, STANDAARD_MANDJE);
      const eindpunt = await zetEindpunt(page);
      await page.route(eindpunt, (r) => (soort === '500' ? r.fulfill({ status: 500, body: '{}' }) : r.abort('failed')));
      await page.goto('/bestellen');
      await vulGeldigIn(page);
      await knop(page).click();

      const melding = form(page).locator('[data-verstuurmelding]');
      await expect(melding).toBeVisible();
      await expect(melding).toHaveText(
        `Er ging iets mis bij het versturen. Probeer opnieuw of mail naar ${site.contact.email}.`,
      );
      await expect(melding).toHaveAttribute('role', 'alert');
      await expect(melding.getByRole('link', { name: site.contact.email })).toHaveAttribute('href', `mailto:${site.contact.email}`);
      await expect(form(page).getByLabel('Naam')).toHaveValue('Lien Peeters');
      await expect(knop(page)).toBeEnabled();
      await expect(bevestiging(page)).toBeHidden();
      expect(await leesMandjeOpslag(page)).toEqual(STANDAARD_MANDJE);
    });
  }

  test('zonder eindpunt: mailto met onderwerp en aanvraag, melding, mandje blijft', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    await vangMailto(page);
    await page.goto('/bestellen');
    await vulGeldigIn(page);
    await knop(page).click();

    const melding = form(page).locator('[data-verstuurmelding]');
    await expect(melding).toHaveText('Je mailprogramma werd geopend. Verstuur de mail om je bestelling te plaatsen.');
    const urls = await page.evaluate(() => (window as unknown as { geopendeMailto: string[] }).geopendeMailto);
    expect(urls).toHaveLength(1);
    const url = new URL(urls[0]);
    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe(site.contact.email);
    expect(url.searchParams.get('subject')).toBe('Bestelling via de website – Lien Peeters');
    const body = url.searchParams.get('body')!.replace(/ /g, ' ');
    expect(body).toContain('naam: Lien Peeters');
    expect(body).toContain('producten: 1× Framboos-pistache cake (vanaf € 32 per stuk), 1× Klassieke brookies');
    expect(body).toContain('totaal: vanaf € 56');
    expect(await leesMandjeOpslag(page)).toEqual(STANDAARD_MANDJE);
    await expect(bevestiging(page)).toBeHidden();
  });

  test('bevestiging gecentreerd en zonder horizontale scroll', async ({ page }) => {
    await zetMandje(page, STANDAARD_MANDJE);
    const eindpunt = await zetEindpunt(page);
    await page.route(eindpunt, (r) => r.fulfill({ status: 200, body: '{}' }));
    await page.goto('/bestellen');
    await vulGeldigIn(page);
    await knop(page).click();
    const kaart = page.locator('.bevestiging__kaart');
    await expect(kaart).toBeVisible();
    const b = (await kaart.boundingBox())!;
    const breedte = page.viewportSize()!.width;
    expect(Math.abs(b.x - (breedte - b.x - b.width))).toBeLessThan(2);
    expect(await kaart.evaluate((el) => getComputedStyle(el).textAlign)).toBe('center');
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(scroll).toBeLessThanOrEqual(0);
  });
});
