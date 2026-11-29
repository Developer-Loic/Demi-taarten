/**
 * Winkelmandje (S21): de enige plek die het mandje leest en schrijft.
 *
 * - Bewaard in `localStorage` onder `demi-mandje` als lijst van `{ slug, aantal }`.
 * - De opmerking bij de bestelling (S22) staat apart onder `demi-mandje-opmerking`.
 * - Elke wijziging stuurt het event `mandje:gewijzigd` uit op `window`
 *   (detail: `{ items }`). Ook een wijziging in een ander tabblad
 *   (`storage`-event) wordt zo doorgegeven.
 * - Kapotte of verouderde inhoud laat de site niet crashen: kapotte JSON
 *   geeft een leeg mandje, onbekende slugs en ongeldige aantallen worden
 *   weggelaten en de opgeschoonde lijst wordt teruggeschreven.
 *
 * De productgegevens (naam, prijs, porties, foto) komen uit de catalogus
 * die BaseLayout op elke pagina zet (`#demi-producten`, ProductCatalogus.astro).
 */

export const MANDJE_SLEUTEL = 'demi-mandje';
export const OPMERKING_SLEUTEL = 'demi-mandje-opmerking';
export const MANDJE_EVENT = 'mandje:gewijzigd';
/** Maximum aantal stuks per product (S22). */
export const MAX_AANTAL = 10;

export interface MandjeItem {
  slug: string;
  aantal: number;
}

export interface CatalogusProduct {
  slug: string;
  naam: string;
  prijsVanaf: number;
  porties: string;
  foto: string;
  fotoAlt: string;
}

export interface MandjeRegel extends MandjeItem {
  product: CatalogusProduct;
}

let catalogusCache: Map<string, CatalogusProduct> | null = null;

/** Alle producten van de site (uit de JSON op de pagina), per slug. */
export function catalogus(): Map<string, CatalogusProduct> {
  if (catalogusCache) return catalogusCache;
  const map = new Map<string, CatalogusProduct>();
  try {
    const el = document.getElementById('demi-producten');
    const lijst = el?.textContent ? (JSON.parse(el.textContent) as CatalogusProduct[]) : [];
    for (const p of lijst) map.set(p.slug, p);
  } catch {
    /* geen of kapotte catalogus: lege kaart */
  }
  catalogusCache = map;
  return map;
}

function opslag(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null; // bv. opslag geblokkeerd door de browser
  }
}

/** Maakt van willekeurige (opgeslagen) inhoud een geldige mandjelijst. */
export function schoonOp(ruw: unknown, bekend: Map<string, CatalogusProduct> = catalogus()): MandjeItem[] {
  if (!Array.isArray(ruw)) return [];
  const uit = new Map<string, number>();
  for (const item of ruw) {
    if (!item || typeof item !== 'object') continue;
    const { slug, aantal } = item as Partial<MandjeItem>;
    if (typeof slug !== 'string' || !bekend.has(slug)) continue;
    const n = Math.floor(Number(aantal));
    if (!Number.isFinite(n) || n < 1) continue;
    uit.set(slug, Math.min(MAX_AANTAL, (uit.get(slug) ?? 0) + n));
  }
  return [...uit].map(([slug, aantal]) => ({ slug, aantal }));
}

/** Leest het mandje (opgeschoond). Ongeldige inhoud wordt meteen hersteld. */
export function leesMandje(): MandjeItem[] {
  const s = opslag();
  if (!s) return [];
  const tekst = s.getItem(MANDJE_SLEUTEL);
  if (tekst === null) return [];
  let ruw: unknown;
  try {
    ruw = JSON.parse(tekst);
  } catch {
    ruw = [];
  }
  const items = schoonOp(ruw);
  const opgeschoond = JSON.stringify(items);
  if (opgeschoond !== tekst) {
    try {
      if (items.length) s.setItem(MANDJE_SLEUTEL, opgeschoond);
      else s.removeItem(MANDJE_SLEUTEL);
    } catch {
      /* opslag vol of geblokkeerd */
    }
  }
  return items;
}

function meld(items: MandjeItem[]) {
  window.dispatchEvent(new CustomEvent(MANDJE_EVENT, { detail: { items } }));
}

function schrijf(items: MandjeItem[]): MandjeItem[] {
  const s = opslag();
  const schoon = schoonOp(items);
  try {
    if (schoon.length) s?.setItem(MANDJE_SLEUTEL, JSON.stringify(schoon));
    else s?.removeItem(MANDJE_SLEUTEL);
  } catch {
    /* opslag vol of geblokkeerd */
  }
  meld(schoon);
  return schoon;
}

/** Voegt `aantal` stuks toe (max. MAX_AANTAL per product). */
export function voegToe(slug: string, aantal = 1): MandjeItem[] {
  const items = leesMandje();
  const bestaand = items.find((i) => i.slug === slug);
  if (bestaand) bestaand.aantal = Math.min(MAX_AANTAL, bestaand.aantal + aantal);
  else items.push({ slug, aantal: Math.min(MAX_AANTAL, aantal) });
  return schrijf(items);
}

/** Zet het aantal van een product (begrensd op 1–MAX_AANTAL). */
export function zetAantal(slug: string, aantal: number): MandjeItem[] {
  const items = leesMandje();
  const item = items.find((i) => i.slug === slug);
  if (item) item.aantal = Math.max(1, Math.min(MAX_AANTAL, Math.floor(aantal)));
  return schrijf(items);
}

/** Haalt een product uit het mandje. */
export function verwijder(slug: string): MandjeItem[] {
  return schrijf(leesMandje().filter((i) => i.slug !== slug));
}

/** Maakt het mandje leeg (ook de opmerking). */
export function leegMandje(): MandjeItem[] {
  try {
    opslag()?.removeItem(OPMERKING_SLEUTEL);
  } catch {
    /* geblokkeerd */
  }
  return schrijf([]);
}

/** Totaal aantal stuks in het mandje. */
export function totaalAantal(items: MandjeItem[] = leesMandje()): number {
  return items.reduce((som, i) => som + i.aantal, 0);
}

/** Mandje met de productgegevens erbij. */
export function mandjeRegels(items: MandjeItem[] = leesMandje()): MandjeRegel[] {
  const kaart = catalogus();
  return items.flatMap((i) => {
    const product = kaart.get(i.slug);
    return product ? [{ ...i, product }] : [];
  });
}

/** Som van prijs × aantal ("vanaf"-bedrag). */
export function subtotaal(regels: MandjeRegel[] = mandjeRegels()): number {
  return Math.round(regels.reduce((som, r) => som + r.product.prijsVanaf * r.aantal, 0) * 100) / 100;
}

export function leesOpmerking(): string {
  try {
    return opslag()?.getItem(OPMERKING_SLEUTEL) ?? '';
  } catch {
    return '';
  }
}

export function zetOpmerking(tekst: string) {
  try {
    if (tekst.trim()) opslag()?.setItem(OPMERKING_SLEUTEL, tekst);
    else opslag()?.removeItem(OPMERKING_SLEUTEL);
  } catch {
    /* geblokkeerd */
  }
}

/** Luistert naar wijzigingen (ook uit andere tabbladen). Geeft een afmeldfunctie terug. */
export function bijWijziging(fn: (items: MandjeItem[]) => void): () => void {
  const lokaal = (e: Event) => fn((e as CustomEvent<{ items: MandjeItem[] }>).detail.items);
  const anderTabblad = (e: StorageEvent) => {
    if (e.key === MANDJE_SLEUTEL || e.key === null) fn(leesMandje());
  };
  window.addEventListener(MANDJE_EVENT, lokaal);
  window.addEventListener('storage', anderTabblad);
  return () => {
    window.removeEventListener(MANDJE_EVENT, lokaal);
    window.removeEventListener('storage', anderTabblad);
  };
}
