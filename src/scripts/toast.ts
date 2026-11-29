/**
 * Toast "Toegevoegd aan je mandje" (S30). De opmaak staat in Toast.astro.
 * - Verdwijnt na 5s; hover of focus in de toast pauzeert de timer, die
 *   verder loopt als je weggaat.
 * - Een nieuwe toevoeging vervangt de inhoud (nooit meerdere toasts).
 * - Schuift in (350ms, --ease-out) en sluit met een fade (200ms, --ease-in).
 * De elementen worden telkens opnieuw opgezocht, want na een
 * paginaovergang (S33) staat er een nieuwe toast in de pagina.
 */
import type { CatalogusProduct } from './mandje';

const DUUR_MS = 5000;

let toastEl: HTMLElement | null = null;
let resterend = DUUR_MS;
let gestartOp = 0;
let timer = 0;
let sluitTimer = 0;
let opener: HTMLElement | null = null;

function stopTimer() {
  if (!timer) return;
  clearTimeout(timer);
  timer = 0;
  resterend = Math.max(0, resterend - (performance.now() - gestartOp));
}

function startTimer() {
  clearTimeout(timer);
  gestartOp = performance.now();
  timer = window.setTimeout(() => sluitToast(), resterend);
}

/** Pauzeert zolang de muis erover staat of de focus erin zit. */
function moetPauzeren(t: HTMLElement) {
  return t.matches(':hover') || t.contains(document.activeElement);
}

function koppel(t: HTMLElement) {
  if (t.dataset.gekoppeld) return;
  t.dataset.gekoppeld = '1';
  t.addEventListener('mouseenter', stopTimer);
  t.addEventListener('focusin', stopTimer);
  t.addEventListener('mouseleave', () => {
    if (t.classList.contains('is-open') && !moetPauzeren(t)) startTimer();
  });
  t.addEventListener('focusout', (e) => {
    if (t.classList.contains('is-open') && !t.contains(e.relatedTarget as Node | null) && !t.matches(':hover')) startTimer();
  });
  t.querySelector('[data-toast-sluiten]')?.addEventListener('click', () => {
    const terug = opener;
    sluitToast();
    if (terug?.isConnected) terug.focus();
  });
}

export function sluitToast() {
  const t = toastEl;
  clearTimeout(timer);
  timer = 0;
  if (!t || !t.isConnected || t.hidden) return;
  t.classList.remove('is-open', 'is-start');
  clearTimeout(sluitTimer);
  // Fade (200ms) en daarna echt verbergen.
  sluitTimer = window.setTimeout(() => {
    if (!t.classList.contains('is-open')) t.hidden = true;
  }, 220);
}

/** Toont (of vervangt) de toast voor `product`. `bron` krijgt de focus terug bij "Verder kijken". */
export function toonToast(product: CatalogusProduct, bron?: HTMLElement) {
  const t = document.querySelector<HTMLElement>('[data-toast]');
  if (!t) return;
  toastEl = t;
  opener = bron ?? null;
  koppel(t);

  const foto = t.querySelector<HTMLImageElement>('[data-toast-foto]');
  if (foto) foto.src = product.foto;
  const naam = t.querySelector<HTMLElement>('[data-toast-naam]');
  if (naam) naam.textContent = product.naam;

  // Desktop: net onder de (eventueel compacte) header.
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (header) t.style.setProperty('--toast-top', `${Math.round(header.getBoundingClientRect().bottom + 16)}px`);

  clearTimeout(sluitTimer);
  if (t.hidden || !t.classList.contains('is-open')) {
    t.hidden = false;
    t.classList.add('is-start');
    void t.offsetWidth; // beginstaat vastleggen voor de overgang
    t.classList.remove('is-start');
    t.classList.add('is-open');
  }

  resterend = DUUR_MS;
  if (moetPauzeren(t)) stopTimer();
  else startTimer();
}
