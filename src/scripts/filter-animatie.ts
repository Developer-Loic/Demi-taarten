/**
 * Filteranimatie op Aanbod en Galerij (design.md §8.5 en §8.4, S38).
 *
 * - `filterMetOvergang`: FLIP-techniek. De filter wordt meteen (synchroon)
 *   toegepast, zodat de staat van de pagina altijd klopt; daarna:
 *   blijvende items schuiven van hun oude naar hun nieuwe plek (400ms,
 *   --ease-in-out), verdwijnende items faden uit met scale(0.95) (200ms,
 *   --ease-in; via een kopie op de oude plek die daarna verdwijnt) en
 *   terugkomende items faden in op hun plek. Snel na elkaar klikken breekt
 *   de lopende animatie af; de eindstaat is die van de laatste klik.
 * - `koppelPill`: een framboos "pill" die naar de gekozen chip schuift
 *   (clip-path, 350ms) en de gekozen chip in beeld scrolt.
 * Bij beperkte beweging wisselt alles meteen.
 */
import { bewegingBeperkt, easing } from './pagina';

const SCHUIF_MS = 400;
const UIT_MS = 200;
const IN_MS = 300;

const lopend = new WeakMap<HTMLElement, Animation[]>();
let kopieen: HTMLElement[] = [];

function stopLopend(items: HTMLElement[]) {
  for (const item of items) {
    lopend.get(item)?.forEach((a) => a.cancel());
    lopend.delete(item);
  }
  kopieen.forEach((k) => k.remove());
  kopieen = [];
}

/** Een onzichtbare, niet-bedienbare kopie van een verdwijnend item op zijn oude plek. */
function maakKopie(item: HTMLElement, r: DOMRect): HTMLElement {
  const kopie = item.cloneNode(true) as HTMLElement;
  kopie.removeAttribute('id');
  kopie.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  kopie.querySelectorAll('dialog').forEach((el) => el.remove());
  kopie.removeAttribute('data-aanbod-item');
  kopie.removeAttribute('data-galerij-item');
  kopie.setAttribute('aria-hidden', 'true');
  kopie.inert = true;
  kopie.dataset.filterKopie = '';
  Object.assign(kopie.style, {
    position: 'absolute',
    left: `${r.left + window.scrollX}px`,
    top: `${r.top + window.scrollY}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    margin: '0',
    pointerEvents: 'none',
    zIndex: '1',
    listStyle: 'none',
  });
  document.body.append(kopie);
  return kopie;
}

export function filterMetOvergang(items: HTMLElement[], pasToe: () => void) {
  stopLopend(items);
  if (bewegingBeperkt() || typeof document.body.animate !== 'function') {
    pasToe();
    return;
  }

  // First: waar staat alles nu?
  const voor = new Map<HTMLElement, DOMRect>();
  for (const item of items) if (!item.hidden) voor.set(item, item.getBoundingClientRect());

  pasToe();

  // Last + Invert + Play
  const inUit = easing('--ease-in-out');
  for (const item of items) {
    const oud = voor.get(item);
    if (item.hidden) {
      if (!oud || oud.width === 0) continue;
      // Verdwijnt: kopie op de oude plek fadet uit met scale(0.95).
      const kopie = maakKopie(item, oud);
      kopieen.push(kopie);
      kopie
        .animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.95)' }], {
          duration: UIT_MS,
          easing: easing('--ease-in'),
          fill: 'forwards',
        })
        .finished.then(
          () => kopie.remove(),
          () => kopie.remove(),
        );
      continue;
    }
    const nieuw = item.getBoundingClientRect();
    if (!oud) {
      // Komt terug: fadet in op zijn plek.
      lopend.set(item, [
        item.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: IN_MS,
          delay: 120,
          easing: easing('--ease-out'),
          fill: 'backwards',
        }),
      ]);
      continue;
    }
    const dx = oud.left - nieuw.left;
    const dy = oud.top - nieuw.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
    // Blijft: schuift naar zijn nieuwe plek.
    lopend.set(item, [
      item.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], {
        duration: SCHUIF_MS,
        easing: inUit,
      }),
    ]);
  }
}

/** Scrolt een chip (zacht) in beeld binnen de horizontaal scrollbare chipbalk. */
export function scrolChipInBeeld(chip: HTMLElement, zacht = true) {
  const balk = chip.closest<HTMLElement>('[data-filterbalk-chips]');
  if (!balk || balk.scrollWidth <= balk.clientWidth) return;
  const b = balk.getBoundingClientRect();
  const c = chip.getBoundingClientRect();
  const marge = 24;
  if (c.left >= b.left + marge && c.right <= b.right - marge) return;
  const doel = balk.scrollLeft + (c.left - b.left) - (b.width - c.width) / 2;
  balk.scrollTo({ left: Math.max(0, doel), behavior: zacht && !bewegingBeperkt() ? 'smooth' : 'auto' });
}

/** Schuivende pill-indicator in een groep keuze-chips. Geeft `zet(van, naar)` terug. */
export function koppelPill(groep: HTMLElement, signal: AbortSignal) {
  let pill = groep.querySelector<HTMLElement>('[data-filter-pill]');
  if (!pill) {
    pill = document.createElement('span');
    pill.className = 'filterbalk__pill';
    pill.dataset.filterPill = '';
    pill.setAttribute('aria-hidden', 'true');
    groep.prepend(pill);
  }
  const p = pill;
  let timer = 0;

  const clipVoor = (chip: HTMLElement) => {
    const links = chip.offsetLeft;
    const boven = chip.offsetTop;
    const rechts = groep.clientWidth - (links + chip.offsetWidth);
    const onder = groep.clientHeight - (boven + chip.offsetHeight);
    return `inset(${boven}px ${rechts}px ${onder}px ${links}px round 999px)`;
  };

  const stop = () => {
    clearTimeout(timer);
    groep.classList.remove('is-schuiven');
    // De chip krijgt zijn vulling terug (200ms); de pill verdwijnt pas daarna.
    p.style.transition = 'opacity 0s linear 220ms';
    p.style.opacity = '0';
  };
  signal.addEventListener('abort', stop);

  return {
    /** Laat de pill van `van` naar `naar` schuiven en scrolt `naar` in beeld. */
    zet(van: HTMLElement | null, naar: HTMLElement) {
      scrolChipInBeeld(naar);
      if (!van || van === naar || bewegingBeperkt()) {
        stop();
        return;
      }
      clearTimeout(timer);
      // Vertrekpunt: de vorige chip (zonder overgang).
      p.style.transition = 'none';
      p.style.clipPath = clipVoor(van);
      p.style.opacity = '1';
      groep.classList.add('is-schuiven');
      void p.offsetWidth;
      p.style.transition = '';
      p.style.clipPath = clipVoor(naar);
      timer = window.setTimeout(stop, 380);
    },
  };
}
