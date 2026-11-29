/**
 * Toevoegen aan het mandje vanaf een productkaart (design.md §8.6, S29–S31).
 *
 * Eén klikluisteraar voor alle knoppen met `data-mandje-toevoegen` (ook na
 * een paginaovergang, S33). Per klik:
 * 1. het mandje bijwerken via src/scripts/mandje.ts (+1, max. 10);
 * 2. aankondigen via aria-live ("… toegevoegd. 2 items in je mandje.");
 * 3. knop-feedback: kort een draaiend strikje (max. 300ms), dan
 *    "✓ Toegevoegd" (1,5s), dan terug (S29/S31);
 * 4. een ronde kopie van de foto vliegt in een boog naar het mandje-icoon,
 *    dat bij aankomst schudt terwijl de teller "popt" (S31);
 * 5. de toast (S30).
 * Bij prefers-reduced-motion: geen spinner, geen vlucht, geen schud of pop.
 */
import { MAX_AANTAL, catalogus, leesMandje, totaalAantal, voegToe } from './mandje';
import { bewegingBeperkt, easing } from './pagina';
import { toonToast } from './toast';

const SPINNER_MS = 250;
const TOEGEVOEGD_MS = 1500;
const VLIEG_MS = 600;

/* ---- Aankondigen (aria-live) -------------------------------------------- */
let aankondigTimer = 0;
export function kondigAan(tekst: string) {
  const gebied = document.querySelector<HTMLElement>('[data-mandje-aankondiging]');
  if (!gebied) return;
  gebied.textContent = '';
  clearTimeout(aankondigTimer);
  // Even leegmaken, zodat dezelfde zin opnieuw voorgelezen wordt.
  aankondigTimer = window.setTimeout(() => (gebied.textContent = tekst), 50);
}

/* ---- Knop-feedback --------------------------------------------------------- */
const knopTimers = new WeakMap<HTMLElement, number[]>();

function knopFeedback(knop: HTMLElement) {
  knopTimers.get(knop)?.forEach(clearTimeout);
  const timers: number[] = [];
  // S43: de toegankelijke naam bevat altijd de zichtbare tekst (WCAG 2.5.3),
  // dus ook "toegevoegd" zolang dat op de knop staat.
  const label = knop.dataset.label ?? knop.getAttribute('aria-label') ?? '';
  knop.dataset.label = label;
  const toegevoegd = () => {
    knop.dataset.staat = 'toegevoegd';
    if (label) knop.setAttribute('aria-label', `${label}: toegevoegd`);
    timers.push(
      window.setTimeout(() => {
        delete knop.dataset.staat;
        if (label) knop.setAttribute('aria-label', label);
      }, TOEGEVOEGD_MS),
    );
  };
  if (bewegingBeperkt()) toegevoegd();
  else {
    knop.dataset.staat = 'bezig';
    timers.push(window.setTimeout(toegevoegd, SPINNER_MS));
  }
  knopTimers.set(knop, timers);
}

/* ---- Vliegende thumbnail en mandje-feedback (S31) --------------------------- */
let vorigeVlucht: { el: HTMLElement; anim: Animation } | null = null;

/** Het mandje-icoon dat nu zichtbaar is (desktop of mobiel, compact of niet). */
function zichtbaarMandje(): HTMLElement | null {
  const kandidaten = [...document.querySelectorAll<HTMLElement>('[data-mandje-link]')];
  return kandidaten.find((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden') ?? null;
}

function mandjeFeedback(link: HTMLElement | null) {
  if (!link || bewegingBeperkt()) return;
  link.querySelector('.icoon')?.animate(
    [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0deg)' }],
    { duration: 400, easing: easing('--ease-out') },
  );
  const badge = link.querySelector<HTMLElement>('[data-mandje-teller]');
  if (badge && !badge.hidden) {
    badge.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], {
      duration: 350,
      easing: easing('--ease-spring'),
    });
  }
}

function vlieg(knop: HTMLElement) {
  if (bewegingBeperkt()) return;
  const doel = zichtbaarMandje();
  const foto = knop.closest('[data-product]')?.querySelector<HTMLImageElement>('.productkaart__foto img');
  if (!doel || !foto || typeof document.body.animate !== 'function') {
    mandjeFeedback(doel);
    return;
  }

  // Nooit meer dan één kopie tegelijk.
  if (vorigeVlucht) {
    vorigeVlucht.anim.cancel();
    vorigeVlucht.el.remove();
  }

  const a = foto.getBoundingClientRect();
  const b = doel.getBoundingClientRect();
  const start = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
  const eind = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  // Controlepunt boven het hoogste punt: een boog omhoog.
  const ctrl = { x: start.x + (eind.x - start.x) * 0.35, y: Math.min(start.y, eind.y) - 140 };

  const el = document.createElement('img');
  el.src = foto.currentSrc || foto.src;
  el.alt = '';
  el.setAttribute('aria-hidden', 'true');
  el.className = 'vlieg-foto';
  el.dataset.vliegFoto = '';
  el.style.left = `${start.x - 24}px`;
  el.style.top = `${start.y - 24}px`;
  document.body.append(el);

  const STAPPEN = 12;
  const frames: Keyframe[] = Array.from({ length: STAPPEN + 1 }, (_, i) => {
    const t = i / STAPPEN;
    const u = 1 - t;
    const x = u * u * start.x + 2 * u * t * ctrl.x + t * t * eind.x;
    const y = u * u * start.y + 2 * u * t * ctrl.y + t * t * eind.y;
    const schaal = 1 - t * (1 - 16 / 48); // 48px → 16px
    return {
      offset: t,
      transform: `translate(${(x - start.x).toFixed(1)}px, ${(y - start.y).toFixed(1)}px) scale(${schaal.toFixed(3)})`,
      opacity: t < 0.75 ? 1 : Math.max(0, 1 - (t - 0.75) / 0.25),
    };
  });

  const anim = el.animate(frames, { duration: VLIEG_MS, easing: easing('--ease-in-out'), fill: 'forwards' });
  const vlucht = { el, anim };
  vorigeVlucht = vlucht;
  const opruimen = () => {
    el.remove();
    if (vorigeVlucht === vlucht) vorigeVlucht = null;
  };
  anim.finished.then(() => {
    opruimen();
    mandjeFeedback(zichtbaarMandje());
  }, opruimen);
  // Vangnet: na de vlucht nooit een hangende kopie.
  window.setTimeout(opruimen, VLIEG_MS + 250);
}

/* ---- Klik op "In mijn mandje" -------------------------------------------- */
document.addEventListener('click', (event) => {
  const knop = (event.target as Element | null)?.closest<HTMLElement>('[data-mandje-toevoegen]');
  if (!knop) return;
  const slug = knop.dataset.slug;
  const product = slug ? catalogus().get(slug) : undefined;
  if (!slug || !product) return;

  const huidig = leesMandje().find((i) => i.slug === slug)?.aantal ?? 0;
  if (huidig >= MAX_AANTAL) {
    kondigAan(`Maximum bereikt voor ${product.naam}.`);
    return;
  }

  const totaal = totaalAantal(voegToe(slug));
  kondigAan(`${product.naam} toegevoegd. ${totaal} ${totaal === 1 ? 'item' : 'items'} in je mandje.`);
  knopFeedback(knop);
  vlieg(knop);
  toonToast(product, knop);
});
