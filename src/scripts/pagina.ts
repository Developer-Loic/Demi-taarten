/**
 * Levenscyclus van een pagina met Astro's ClientRouter (S33).
 *
 * Met de ClientRouter wordt een gebundeld script maar één keer uitgevoerd,
 * ook als je daarna naar een andere pagina navigeert. De inhoud van <body>
 * wordt bij elke navigatie vervangen. Scripts die iets met de pagina doen,
 * registreren daarom hun opstartcode via `opElkePagina`:
 *
 * - De code draait meteen (bij het eerste laden) en daarna na elke
 *   client-side navigatie (`astro:page-load`), één keer per nieuwe <body>.
 * - Ze krijgt een AbortSignal dat afbreekt vlak voor de volgende wissel
 *   (`astro:before-swap`). Gebruik het voor luisteraars op `window` of
 *   `document` (`{ signal }`), zodat ze niet dubbel blijven hangen.
 */

type Opstart = (signal: AbortSignal) => void;

export function opElkePagina(opstart: Opstart): void {
  let body: HTMLElement | null = null;
  let controller: AbortController | null = null;

  const start = () => {
    if (body === document.body) return; // deze pagina is al opgestart
    controller?.abort();
    controller = new AbortController();
    body = document.body;
    try {
      opstart(controller.signal);
    } catch (fout) {
      console.error(fout);
    }
  };

  document.addEventListener('astro:before-swap', () => {
    controller?.abort();
    controller = null;
  });
  document.addEventListener('astro:page-load', start);
  start();
}

/** Voert `fn` uit direct na het wisselen van de pagina, vóór de nieuwe pagina in beeld komt. */
export function naWissel(fn: () => void): void {
  document.addEventListener('astro:after-swap', fn);
}

/**
 * Vraagt de bezoeker om beperkte beweging (design.md §8.9)? Via het toestel
 * (prefers-reduced-motion) of de schakelaar in de footer (S42): beide zetten
 * `.minder-beweging` op <html> (zie beweging.ts).
 */
export function bewegingBeperkt(): boolean {
  return document.documentElement.classList.contains('minder-beweging');
}

/** Leest een duur in ms uit een CSS-variabele (bv. '--dur-md'), met een terugvalwaarde. */
export function duur(variabele: string, terugval: number): number {
  const waarde = getComputedStyle(document.documentElement).getPropertyValue(variabele).trim();
  const ms = parseFloat(waarde);
  if (!Number.isFinite(ms)) return terugval;
  return waarde.endsWith('ms') ? ms : waarde.endsWith('s') ? ms * 1000 : ms;
}

/** Leest een easing (bv. '--ease-out') uit een CSS-variabele. */
export function easing(variabele: string, terugval = 'ease'): string {
  return getComputedStyle(document.documentElement).getPropertyValue(variabele).trim() || terugval;
}
