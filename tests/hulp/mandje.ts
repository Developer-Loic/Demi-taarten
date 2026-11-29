import type { Page } from '@playwright/test';

export const MANDJE_SLEUTEL = 'demi-mandje';
export const OPMERKING_SLEUTEL = 'demi-mandje-opmerking';

/** Standaardmandje uit de stories: 1× framboos-pistache cake (€ 32) + 1× brookies (€ 24) = € 56. */
export const STANDAARD_MANDJE = [
  { slug: 'framboos-pistache-cake', aantal: 1 },
  { slug: 'klassieke-brookies', aantal: 1 },
];

/**
 * Zet de inhoud van localStorage vóór de pagina laadt. Enkel bij de eerste
 * navigatie van het tabblad, zodat herladen de (gewijzigde) inhoud bewaart.
 * `inhoud` mag ook een ruwe tekst zijn (bv. kapotte JSON).
 */
export async function zetMandje(page: Page, inhoud: unknown, opmerking?: string) {
  const tekst = typeof inhoud === 'string' ? inhoud : JSON.stringify(inhoud);
  await page.addInitScript(
    ([sleutel, waarde, opSleutel, op]) => {
      if (sessionStorage.getItem('__mandje_gezet')) return;
      sessionStorage.setItem('__mandje_gezet', '1');
      localStorage.setItem(sleutel, waarde);
      if (op) localStorage.setItem(opSleutel, op);
    },
    [MANDJE_SLEUTEL, tekst, OPMERKING_SLEUTEL, opmerking ?? ''] as const,
  );
}

export async function leesMandjeOpslag(page: Page) {
  return page.evaluate((s) => JSON.parse(localStorage.getItem(s) ?? '[]'), MANDJE_SLEUTEL);
}

/** Tekst met harde spaties omgezet naar gewone spaties. */
export const normaal = (t: string | null) => (t ?? '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
