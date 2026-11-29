/**
 * Scripts die op elke pagina draaien (via BaseLayout):
 * - S29–S31: toevoegen aan het mandje (zie toevoegen.ts)
 * - S33: focus na een paginaovergang
 * - S34: gedeelde elementen (morph) tussen pagina's
 * - S35: scroll-reveal
 * - S36: parallax
 * - S40: terug-naar-boven-knop
 * - S41/S42: beperkte beweging (zie beweging.ts)
 */
import { startBeweging } from './beweging';
import './toevoegen';
import { startReveal, toonMeteen } from './reveal';
import { bewegingBeperkt, naWissel, opElkePagina } from './pagina';
import { vulBestelOverzicht } from './bestel-overzicht';
import { sluitToast } from './toast';

/* ---- .js op <html> blijft staan na een paginaovergang ----------------------
   (Astro neemt de attributen van de nieuwe <html> over.) */
naWissel(() => document.documentElement.classList.add('js'));

/* ---- S41/S42: .minder-beweging op <html> (toestel of schakelaar) ---------- */
startBeweging();

/* ---- S33: focus na navigatie ----------------------------------------------
   Na een client-side navigatie gaat de focus naar <main> (tabindex="-1"),
   zodat Tab verdergaat in de nieuwe inhoud. Astro kondigt de nieuwe
   paginatitel zelf aan (aria-live). Bij een anker (#…) gaat de focus naar
   dat doel. */
let genavigeerd = false;
document.addEventListener('astro:before-swap', () => {
  genavigeerd = true;
  sluitToast();
});
document.addEventListener('astro:page-load', () => {
  if (!genavigeerd) return;
  genavigeerd = false;
  const hash = decodeURIComponent(location.hash.slice(1));
  const doel = hash ? document.getElementById(hash) : null;
  const focusDoel = doel ?? document.querySelector<HTMLElement>('main');
  if (!focusDoel) return;
  if (doel && !doel.hasAttribute('tabindex') && !doel.matches('a[href], button, input, select, textarea')) {
    doel.setAttribute('tabindex', '-1');
  }
  focusDoel.focus({ preventScroll: true });
});

/* ---- S34: gedeelde elementen (morph) ----------------------------------------
   Enkel het aangeklikte product (Home → Aanbod) en de foto's van het mandje
   (Winkelmandje → Bestellen) krijgen tijdens de overgang dezelfde
   view-transition-name op de oude én de nieuwe pagina. Zo staat elke naam
   maar één keer op een pagina, en ontsnappen andere foto's niet uit hun
   carrousel. */
interface Voorbereiding extends Event {
  sourceElement?: Element;
  from: URL;
  to: URL;
}

let morph: { soort: 'product'; slug: string } | { soort: 'mandje' } | null = null;

const productNaam = (slug: string) => `product-${slug}`;

function geefNaam(el: HTMLElement | null | undefined, naam: string) {
  if (!el) return;
  el.style.setProperty('view-transition-name', naam);
  el.style.setProperty('view-transition-class', 'product');
  el.dataset.morph = '';
}

function wisNamen() {
  document.querySelectorAll<HTMLElement>('[data-morph]').forEach((el) => {
    el.style.removeProperty('view-transition-name');
    el.style.removeProperty('view-transition-class');
    delete el.dataset.morph;
  });
}

document.addEventListener('astro:before-preparation', (e) => {
  const ev = e as Voorbereiding;
  morph = null;
  wisNamen();
  const bron = ev.sourceElement;
  const kaart = bron?.closest<HTMLElement>('[data-product]');
  if (kaart && ev.to.pathname.replace(/\/$/, '') === '/aanbod' && ev.to.hash === `#${kaart.dataset.product}`) {
    morph = { soort: 'product', slug: kaart.dataset.product! };
    geefNaam(kaart.querySelector<HTMLElement>('.productkaart__foto'), productNaam(morph.slug));
  } else if (
    ev.from.pathname.replace(/\/$/, '') === '/winkelmandje' &&
    ev.to.pathname.replace(/\/$/, '') === '/bestellen'
  ) {
    morph = { soort: 'mandje' };
    document.querySelectorAll<HTMLElement>('[data-mandje-rij]').forEach((rij) => {
      if (rij.dataset.slug) geefNaam(rij.querySelector<HTMLElement>('.mandje-rij__foto'), productNaam(rij.dataset.slug));
    });
  }
});

naWissel(() => {
  if (!morph) return;
  if (morph.soort === 'product') {
    const kaart = document.getElementById(morph.slug);
    const foto = kaart?.querySelector<HTMLElement>('.productkaart__foto');
    if (kaart && foto) {
      geefNaam(foto, productNaam(morph.slug));
      toonMeteen(kaart); // niet onzichtbaar wachten op de scroll-reveal
    }
  } else {
    // Het overzicht op /bestellen wordt anders pas na de overgang gevuld.
    const pagina = document.querySelector<HTMLElement>('[data-bestellen]');
    if (pagina) {
      const regels = vulBestelOverzicht(pagina);
      // Zonder deze staat is het overzicht nog verborgen (en is er niets om naartoe te morphen).
      pagina.dataset.mandjeStaat = regels.length ? 'gevuld' : 'leeg';
      pagina.querySelectorAll<HTMLElement>('.overzicht--desktop [data-overzicht-lijst] [data-slug]').forEach((item) => {
        geefNaam(item.querySelector('img'), productNaam(item.dataset.slug!));
      });
    }
  }
  morph = null;
});

document.addEventListener('astro:page-load', () => {
  // Na de overgang hebben de namen geen nut meer.
  requestAnimationFrame(() => setTimeout(wisNamen, 900));
});

/* ---- S36: parallax ----------------------------------------------------------
   Elementen met data-parallax bewegen ca. 10% trager dan de scroll (max.
   40px), enkel via transform. Uit onder 768px en bij beperkte beweging. */
function startParallax(signal: AbortSignal) {
  const elementen = [...document.querySelectorAll<HTMLElement>('[data-parallax]')];
  if (!elementen.length) return;
  const breed = window.matchMedia('(min-width: 768px)');
  const FACTOR = 0.1;
  const MAX = 40;
  let wacht = 0;

  const werkBij = () => {
    wacht = 0;
    const aan = breed.matches && !bewegingBeperkt();
    for (const el of elementen) {
      if (!aan) {
        el.style.removeProperty('transform');
        continue;
      }
      // Afstand van het midden van het element tot het midden van het venster,
      // zonder de huidige verschuiving mee te tellen.
      const huidig = Number(el.dataset.parallaxY ?? 0);
      const r = el.getBoundingClientRect();
      const midden = r.top - huidig + r.height / 2 - window.innerHeight / 2;
      const y = Math.max(-MAX, Math.min(MAX, -midden * FACTOR));
      el.dataset.parallaxY = y.toFixed(1);
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    }
  };
  const plan = () => {
    if (!wacht) wacht = requestAnimationFrame(werkBij);
  };
  window.addEventListener('scroll', plan, { passive: true, signal });
  window.addEventListener('resize', plan, { passive: true, signal });
  breed.addEventListener('change', plan, { signal });
  werkBij();
}

/* ---- S40: terug naar boven ---------------------------------------------------
   Verschijnt na 2 schermhoogtes; verborgen = niet focusbaar (inert). */
function startTerugNaarBoven(signal: AbortSignal) {
  const knop = document.querySelector<HTMLButtonElement>('[data-terug-boven]');
  if (!knop) return;
  let zichtbaar = false;
  const zet = (aan: boolean) => {
    if (aan === zichtbaar) return;
    zichtbaar = aan;
    knop.classList.toggle('is-zichtbaar', aan);
    knop.inert = !aan;
    knop.setAttribute('aria-hidden', String(!aan));
  };
  const werkBij = () => zet(window.scrollY > window.innerHeight * 2);
  knop.inert = true;
  window.addEventListener('scroll', werkBij, { passive: true, signal });
  window.addEventListener('resize', werkBij, { passive: true, signal });
  werkBij();

  knop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: bewegingBeperkt() ? 'auto' : 'smooth' });
    // Focus naar de bovenkant van de pagina; de volgende Tab is de skiplink.
    document.querySelector<HTMLElement>('[data-paginatop]')?.focus({ preventScroll: true });
  });
}

/* ---- S43: horizontaal scrollende lijsten bereikbaar met het toetsenbord ------
   Een lijst met data-scrolbaar zonder eigen focusbare elementen (reviews,
   fotostrook) krijgt tabindex="0" zolang hij echt scrolt, zodat je hem met de
   pijltjes kunt verschuiven. Zonder scroll (desktop) is er geen extra tabstop. */
function startScrolbaar(signal: AbortSignal) {
  const lijsten = [...document.querySelectorAll<HTMLElement>('[data-scrolbaar]')];
  if (!lijsten.length) return;
  const werkBij = () => {
    for (const lijst of lijsten) {
      if (lijst.scrollWidth > lijst.clientWidth + 1) lijst.tabIndex = 0;
      else lijst.removeAttribute('tabindex');
    }
  };
  window.addEventListener('resize', werkBij, { passive: true, signal });
  werkBij();
}

opElkePagina((signal) => {
  startScrolbaar(signal);
  startReveal(signal);
  startParallax(signal);
  startTerugNaarBoven(signal);
});
