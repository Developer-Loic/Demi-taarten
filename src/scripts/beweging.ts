/**
 * Beperkte beweging (design.md §8.9, S41 + S42).
 *
 * Eén bron van waarheid: de klasse `.minder-beweging` op <html>.
 * - Zonder eigen keuze volgt ze `prefers-reduced-motion: reduce` van het toestel.
 * - Met de schakelaar "Beweging beperken" (footer, S42) kiest de bezoeker zelf;
 *   die keuze staat in localStorage (`demi-beweging` = 'beperkt' | 'normaal')
 *   en gaat vóór de instelling van het toestel.
 *
 * Het inline script in de <head> van BaseLayout zet de klasse al vóór de eerste
 * weergave (geen "flits"); deze module houdt ze daarna bij (paginawissel,
 * wijziging van de toestelinstelling, klik op de schakelaar).
 */

export const BEWEGING_SLEUTEL = 'demi-beweging';
export const BEWEGING_KLASSE = 'minder-beweging';

export type BewegingKeuze = 'beperkt' | 'normaal';

const toestel = () => window.matchMedia('(prefers-reduced-motion: reduce)');

/** Terugval als localStorage niet bruikbaar is (bv. privévenster). */
let keuzeInGeheugen: BewegingKeuze | null = null;

export function leesKeuze(): BewegingKeuze | null {
  try {
    const waarde = window.localStorage.getItem(BEWEGING_SLEUTEL);
    if (waarde === 'beperkt' || waarde === 'normaal') return waarde;
  } catch {
    /* geen opslag */
  }
  return keuzeInGeheugen;
}

/** Moet de beweging nu beperkt zijn (keuze of toestel)? */
export function moetBeperken(): boolean {
  const keuze = leesKeuze();
  if (keuze) return keuze === 'beperkt';
  return toestel().matches;
}

/**
 * Zet de klasse op <html> en werkt elke schakelaar op de pagina bij.
 * `afronden`: bij een wissel tijdens het bekijken (schakelaar, toestel) gaan
 * lopende animaties meteen naar hun eindstaat. Niet bij een paginawissel.
 */
export function pasBewegingToe(afronden = false): void {
  const aan = moetBeperken();
  const was = document.documentElement.classList.contains(BEWEGING_KLASSE);
  document.documentElement.classList.toggle(BEWEGING_KLASSE, aan);
  if (afronden && aan && !was) {
    // Lopende animaties en overgangen meteen naar hun eindstaat (bv. een reveal
    // die net startte), zoals bij een pagina die met beperkte beweging laadt.
    for (const animatie of document.getAnimations()) {
      try {
        animatie.finish();
      } catch {
        /* oneindige animaties: die stopt de CSS zelf */
      }
    }
  }
  document.querySelectorAll<HTMLElement>('[data-beweging-schakelaar]').forEach((knop) => {
    knop.setAttribute('aria-checked', String(aan));
  });
}

export function bewaarKeuze(beperkt: boolean): void {
  keuzeInGeheugen = beperkt ? 'beperkt' : 'normaal';
  try {
    window.localStorage.setItem(BEWEGING_SLEUTEL, keuzeInGeheugen);
  } catch {
    /* geen opslag: de keuze geldt tot de pagina herladen wordt */
  }
  pasBewegingToe(true);
}

let gestart = false;

/** Eénmalig: volg wijzigingen van het toestel, paginawissels en klikken op de schakelaar. */
export function startBeweging(): void {
  if (gestart) return;
  gestart = true;
  pasBewegingToe();
  toestel().addEventListener('change', () => pasBewegingToe(true));
  // Astro neemt bij een paginawissel de attributen van de nieuwe <html> over.
  document.addEventListener('astro:after-swap', () => pasBewegingToe());
  document.addEventListener('astro:page-load', () => pasBewegingToe());
  // Andere tabbladen
  window.addEventListener('storage', (e) => {
    if (e.key === BEWEGING_SLEUTEL) pasBewegingToe(true);
  });
  // Gedelegeerd, zodat het ook na een paginawissel werkt (de footer wordt vervangen).
  document.addEventListener('click', (e) => {
    const knop = (e.target as Element | null)?.closest?.('[data-beweging-schakelaar]');
    if (!knop) return;
    bewaarKeuze(knop.getAttribute('aria-checked') !== 'true');
  });
}
