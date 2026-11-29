/**
 * Gedeelde verstuur-hulpfunctie voor alle formulieren (S13).
 *
 * - Staat er in de site-instellingen een formulier-eindpunt
 *   (`site.formulierEindpunt`, bv. een formulierdienst), dan worden de
 *   gegevens als JSON met een POST-verzoek verstuurd. Resultaat: succes of fout.
 * - Is het eindpunt leeg, dan opent een `mailto:`-link naar `site.contact.email`
 *   met het onderwerp en de gegevens in de mailtekst.
 *
 * Gebruikt door bestellen (S25), contact (S27) en de nieuwsbrief (S16).
 */
import { site } from '../config/site';

export type FormulierSoort = 'bestelling' | 'contact' | 'nieuwsbrief' | (string & {});

export type Gegevens = Record<string, string | number | boolean | string[] | null | undefined>;

export type VerstuurResultaat =
  | { ok: true; via: 'post'; status: number }
  | { ok: true; via: 'mailto'; url: string }
  | { ok: false; via: 'post'; status?: number; fout: string };

export interface VerstuurOpties {
  /** Overschrijft `site.formulierEindpunt` (bv. in tests). */
  eindpunt?: string;
  /** Overschrijft `site.contact.email`. */
  email?: string;
  /** Eigen onderwerp (mail en POST), bv. "Bestelling via de website – Lien" (S25). */
  onderwerp?: string;
  /** Hoe de mailto-link geopend wordt (standaard: window.location.href). */
  openMailto?: (url: string) => void;
}

const ONDERWERPEN: Record<string, string> = {
  bestelling: 'Nieuwe bestelling',
  contact: 'Vraag via de website',
  nieuwsbrief: 'Inschrijving nieuwsbrief',
};

export const FOUT_VERSTUREN =
  'Er ging iets mis bij het versturen. Probeer het later opnieuw, of mail me rechtstreeks.';

/** Onderwerp van de mail, bv. "Nieuwe bestelling – Demi-taarten". */
export function onderwerpVoor(soort: FormulierSoort): string {
  return `${ONDERWERPEN[soort] ?? soort} – ${site.naam}`;
}

function waardeAlsTekst(waarde: Gegevens[string]): string {
  if (waarde === null || waarde === undefined) return '';
  if (Array.isArray(waarde)) return waarde.join(', ');
  if (typeof waarde === 'boolean') return waarde ? 'ja' : 'nee';
  return String(waarde);
}

/** Maakt de mailto-link met onderwerp en één regel per gegeven ("naam: waarde"). */
export function maakMailto(
  soort: FormulierSoort,
  gegevens: Gegevens,
  email: string = site.contact.email,
  onderwerp: string = onderwerpVoor(soort),
): string {
  const regels = Object.entries(gegevens)
    .filter(([, w]) => waardeAlsTekst(w) !== '')
    .map(([sleutel, w]) => `${sleutel}: ${waardeAlsTekst(w)}`);
  const params = `subject=${encodeURIComponent(onderwerp)}&body=${encodeURIComponent(regels.join('\n'))}`;
  return `mailto:${email}?${params}`;
}

/** Zet de velden van een formulier om naar een gewoon object (meerdere waarden → lijst). */
export function formulierGegevens(form: HTMLFormElement): Gegevens {
  const uit: Gegevens = {};
  for (const [sleutel, waarde] of new FormData(form)) {
    if (typeof waarde !== 'string') continue; // geen bestanden
    const bestaand = uit[sleutel];
    if (bestaand === undefined) uit[sleutel] = waarde;
    else uit[sleutel] = Array.isArray(bestaand) ? [...bestaand, waarde] : [String(bestaand), waarde];
  }
  return uit;
}

export async function verstuurFormulier(
  soort: FormulierSoort,
  gegevens: Gegevens,
  opties: VerstuurOpties = {},
): Promise<VerstuurResultaat> {
  const eindpunt = opties.eindpunt ?? site.formulierEindpunt;

  if (!eindpunt) {
    const url = maakMailto(soort, gegevens, opties.email ?? site.contact.email, opties.onderwerp ?? onderwerpVoor(soort));
    const open =
      opties.openMailto ??
      ((link: string) => {
        window.location.href = link;
      });
    open(url);
    return { ok: true, via: 'mailto', url };
  }

  try {
    const antwoord = await fetch(eindpunt, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ soort, onderwerp: opties.onderwerp ?? onderwerpVoor(soort), ...gegevens }),
    });
    if (antwoord.ok) return { ok: true, via: 'post', status: antwoord.status };
    return { ok: false, via: 'post', status: antwoord.status, fout: FOUT_VERSTUREN };
  } catch {
    return { ok: false, via: 'post', fout: FOUT_VERSTUREN };
  }
}
