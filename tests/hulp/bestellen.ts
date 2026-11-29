import type { Page } from '@playwright/test';

/** Datum als YYYY-MM-DD, `dagen` na vandaag (lokale tijd). */
export function isoDatum(dagen: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dagen);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

export const form = (page: Page) => page.locator('[data-bestelformulier]');

/** Vult alle verplichte velden geldig in (afhalen). */
export async function vulGeldigIn(page: Page, opties: { naam?: string } = {}) {
  const f = form(page);
  await f.getByLabel('Naam').fill(opties.naam ?? 'Lien Peeters');
  await f.getByLabel('Telefoon').fill('0470 12 34 56');
  await f.getByLabel('E-mail').fill('lien@voorbeeld.be');
  await f.getByLabel(/Gewenste datum/).fill(isoDatum(5));
  await f.getByLabel('Tijdslot').selectOption({ label: 'Middag (12:00 – 14:00)' });
  await f.getByRole('checkbox', { name: /algemene voorwaarden/ }).check();
}

/** Laat formulieren naar een nep-eindpunt posten (testhaak `window.demiFormulierEindpunt`). */
export async function zetEindpunt(page: Page, url = 'https://formulier.test/bestelling') {
  await page.addInitScript((u) => {
    (window as unknown as { demiFormulierEindpunt: string }).demiFormulierEindpunt = u;
  }, url);
  return url;
}

/** Vangt mailto-links op in plaats van ze te openen (testhaak `window.demiOpenMailto`). */
export async function vangMailto(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { demiOpenMailto: (u: string) => void; geopendeMailto: string[] };
    w.geopendeMailto = [];
    w.demiOpenMailto = (u) => w.geopendeMailto.push(u);
  });
}
