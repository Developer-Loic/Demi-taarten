/**
 * Scroll-reveal (design.md §8.3, S35).
 *
 * - Elementen met `data-reveal` (= up, fade, arch of draw) en de kinderen van
 *   een element met `data-reveal-stagger` starten onzichtbaar (CSS in
 *   beweging.css, enkel met `.js` op <html> en zonder beperkte beweging).
 * - Eén IntersectionObserver (threshold 0.15, rootMargin 0px 0px -10% 0px)
 *   zet eenmalig `data-zichtbaar`; terugscrollen laat ze zichtbaar.
 * - Stagger: kinderen die samen in beeld komen, verschijnen na elkaar met
 *   80ms per item, voor max. 6 items; de rest verschijnt samen met het 6e.
 *   Elk kind wordt apart gevolgd, zodat ook lange rasters netjes per rij
 *   verschijnen. Een horizontaal scrollende lijst (carrousel op mobiel)
 *   wordt als geheel gevolgd: kaarten die rechts buiten beeld staan, komen
 *   nooit in de viewport en zouden anders onzichtbaar blijven.
 */
import { bewegingBeperkt } from './pagina';

const STAP_MS = 80;
const MAX_STAPPEN = 6;
const VORMEN = 'path, line, polyline, polygon, circle, ellipse, rect';

/** Maakt een element (en zijn ornamentlijnen) meteen zichtbaar. */
export function toon(el: Element) {
  el.setAttribute('data-zichtbaar', '');
  if (el.getAttribute('data-reveal') === 'fade') {
    // De zoom van de foto loopt even met 900ms; daarna geldt weer de eigen overgang (bv. hover).
    el.setAttribute('data-reveal-bezig', '');
    window.setTimeout(() => el.removeAttribute('data-reveal-bezig'), 1200);
  }
}

/** Toont een element en zijn reveal-voorouders meteen, zonder animatie (bv. het doel van een morph). */
export function toonMeteen(el: Element) {
  const keten: Element[] = [];
  for (let n: Element | null = el; n; n = n.parentElement) {
    if (n.hasAttribute('data-reveal') || n.parentElement?.hasAttribute('data-reveal-stagger')) keten.push(n);
  }
  for (const n of keten) {
    n.setAttribute('data-reveal-direct', '');
    toon(n);
  }
  requestAnimationFrame(() =>
    requestAnimationFrame(() => keten.forEach((n) => n.removeAttribute('data-reveal-direct'))),
  );
}

/** Een lijst die horizontaal scrolt (carrousel met scroll-snap op mobiel). */
function scroltHorizontaal(el: HTMLElement) {
  const x = getComputedStyle(el).overflowX;
  return (x === 'auto' || x === 'scroll') && el.scrollWidth > el.clientWidth + 1;
}

export function startReveal(signal: AbortSignal) {
  // SVG-lijnen in "draw"-elementen krijgen pathLength=1 voor stroke-dashoffset.
  document.querySelectorAll('[data-reveal="draw"]').forEach((el) => {
    el.querySelectorAll<SVGGeometryElement>(VORMEN).forEach((vorm) => vorm.setAttribute('pathLength', '1'));
  });

  const enkel = [...document.querySelectorAll('[data-reveal]')];
  const ouders = [...document.querySelectorAll<HTMLElement>('[data-reveal-stagger]')];
  const carrousels = new Set(ouders.filter(scroltHorizontaal));
  const kinderen = ouders.filter((o) => !carrousels.has(o)).flatMap((ouder) => [...ouder.children]);
  const alle = [...enkel, ...kinderen].filter((el) => !el.hasAttribute('data-zichtbaar'));

  if (bewegingBeperkt() || !('IntersectionObserver' in window)) {
    alle.forEach(toon);
    carrousels.forEach((c) => [...c.children].forEach(toon));
    return;
  }

  // Wat de observer volgt. Een element dat met clip-path verborgen start (arch,
  // getekende lijnen, handtekening) telt voor IntersectionObserver als
  // onzichtbaar en zou nooit "in beeld" komen: daarvoor volgen we de ouder.
  const doelen = new Map<Element, Element[]>();
  const volg = (doel: Element, el: Element) => {
    const lijst = doelen.get(doel) ?? [];
    lijst.push(el);
    doelen.set(doel, lijst);
  };
  for (const el of alle) {
    const geknipt = getComputedStyle(el).clipPath !== 'none' && el.parentElement;
    volg(geknipt ? el.parentElement! : el, el);
  }
  carrousels.forEach((c) => volg(c, c));

  const io = new IntersectionObserver(
    (entries) => {
      // Per stagger-ouder tellen hoeveel kinderen in deze ronde verschijnen.
      const teller = new Map<Element, number>();
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const hoogteGenoeg = e.rootBounds ? e.intersectionRect.height >= e.rootBounds.height * 0.25 : false;
        if (e.intersectionRatio < 0.15 && !hoogteGenoeg) continue;
        io.unobserve(e.target);
        for (const el of (doelen.get(e.target) ?? []) as HTMLElement[]) {
          if (carrousels.has(el)) {
            // Hele carrousel: de kaarten na elkaar (80ms, max. 6 stappen).
            [...el.children].forEach((kind, i) => {
              (kind as HTMLElement).style.setProperty(
                '--reveal-vertraging',
                `${Math.min(i, MAX_STAPPEN - 1) * STAP_MS}ms`,
              );
              toon(kind);
            });
            continue;
          }
          const ouder = el.parentElement?.hasAttribute('data-reveal-stagger') ? el.parentElement : null;
          if (ouder) {
            const n = teller.get(ouder) ?? 0;
            teller.set(ouder, n + 1);
            el.style.setProperty('--reveal-vertraging', `${Math.min(n, MAX_STAPPEN - 1) * STAP_MS}ms`);
          }
          toon(el);
        }
      }
    },
    {
      threshold: Array.from({ length: 21 }, (_, i) => i / 20),
      rootMargin: '0px 0px -10% 0px',
    },
  );

  doelen.forEach((_, doel) => io.observe(doel));
  signal.addEventListener('abort', () => io.disconnect());
}
