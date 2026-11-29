/**
 * Formuliervalidatie in de browser (S13, design.md §6.8).
 *
 * Gebruik: `koppelValidatie(form, { bijGeldig })`. Het formulier krijgt
 * `novalidate`; bij versturen worden ongeldige velden gemarkeerd:
 * kersrode rand, foutmelding eronder (met icoon), `aria-invalid="true"` en
 * `aria-describedby` naar de melding. De focus gaat naar het eerste
 * ongeldige veld. Na de eerste poging wordt elk veld opnieuw gecontroleerd
 * zodra het verandert.
 *
 * Velden staan in een element met `data-veld` en `data-fout-id`
 * (zie de componenten in src/components/formulier/).
 */

type Besturing = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const FOUT_ICOON =
  '<svg class="icoon icoon--fout" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>';

function datumAlsTekst(iso: string): string {
  const [j, m, d] = iso.split('-');
  return j && m && d ? `${d}/${m}/${j}` : iso;
}

/** Nederlandstalige foutmelding voor een ongeldig veld. */
export function foutmeldingVoor(veld: Besturing): string {
  const v = veld.validity;
  if (v.valueMissing) {
    if (veld.dataset.foutLeeg) return veld.dataset.foutLeeg;
    if (veld instanceof HTMLInputElement && veld.type === 'checkbox') return 'Vink dit aan om verder te gaan.';
    if (veld instanceof HTMLSelectElement || (veld instanceof HTMLInputElement && veld.type === 'radio'))
      return 'Maak een keuze.';
    return 'Vul dit veld in.';
  }
  if (v.typeMismatch && veld.type === 'email') return 'Vul een geldig e-mailadres in, bv. naam@voorbeeld.be.';
  if (v.patternMismatch && veld.type === 'tel') return 'Vul een geldig telefoonnummer in, bv. 0470 12 34 56.';
  if (v.rangeUnderflow && veld instanceof HTMLInputElement && veld.type === 'date')
    return `Kies een datum vanaf ${datumAlsTekst(veld.min)}.`;
  if (v.rangeOverflow && veld instanceof HTMLInputElement && veld.type === 'date')
    return `Kies een datum tot en met ${datumAlsTekst(veld.max)}.`;
  if (v.badInput && veld.type === 'date') return 'Vul een geldige datum in.';
  if (v.tooShort && 'minLength' in veld) return `Gebruik minstens ${veld.minLength} tekens.`;
  return veld.validationMessage || 'Dit veld is niet goed ingevuld.';
}

function kader(veld: Element): HTMLElement | null {
  return veld.closest<HTMLElement>('[data-veld]');
}

function besturingen(k: HTMLElement): Besturing[] {
  return [...k.querySelectorAll<Besturing>('input, select, textarea')];
}

function voegToe(el: Element, attr: string, id: string) {
  const ids = (el.getAttribute(attr) ?? '').split(/\s+/).filter(Boolean);
  if (!ids.includes(id)) el.setAttribute(attr, [...ids, id].join(' '));
}

function haalWeg(el: Element, attr: string, id: string) {
  const ids = (el.getAttribute(attr) ?? '').split(/\s+/).filter((x) => x && x !== id);
  if (ids.length) el.setAttribute(attr, ids.join(' '));
  else el.removeAttribute(attr);
}

/** Markeert een veld als ongeldig en toont de melding eronder. */
export function toonFout(veld: Element, melding: string) {
  const k = kader(veld);
  if (!k) return;
  const foutId = k.dataset.foutId!;
  let p = k.querySelector<HTMLElement>('[data-veld-fout]');
  if (!p) {
    p = document.createElement('p');
    p.className = 'veld__fout';
    p.id = foutId;
    p.dataset.veldFout = '';
    k.append(p);
  }
  p.innerHTML = `${FOUT_ICOON}<span></span>`;
  p.querySelector('span')!.textContent = melding;
  k.classList.add('is-ongeldig');
  for (const b of besturingen(k)) {
    b.setAttribute('aria-invalid', 'true');
    voegToe(b, 'aria-describedby', foutId);
  }
  if (k.tagName === 'FIELDSET') voegToe(k, 'aria-describedby', foutId);
}

/** Haalt de foutmarkering van een veld weg. */
export function wisFout(veld: Element) {
  const k = kader(veld);
  if (!k) return;
  const foutId = k.dataset.foutId!;
  k.querySelector('[data-veld-fout]')?.remove();
  k.classList.remove('is-ongeldig');
  for (const b of besturingen(k)) {
    b.removeAttribute('aria-invalid');
    haalWeg(b, 'aria-describedby', foutId);
  }
  if (k.tagName === 'FIELDSET') haalWeg(k, 'aria-describedby', foutId);
}

/** Controleert één veld (en zijn groep) en toont of wist de fout. */
export function controleerVeld(veld: Besturing): boolean {
  if (veld.checkValidity()) {
    wisFout(veld);
    return true;
  }
  toonFout(veld, foutmeldingVoor(veld));
  return false;
}

/** Controleert het hele formulier; geeft het eerste ongeldige veld terug (of null). */
export function valideerFormulier(form: HTMLFormElement): Besturing | null {
  let eerste: Besturing | null = null;
  const gezien = new Set<HTMLElement>();
  for (const veld of form.querySelectorAll<Besturing>('input, select, textarea')) {
    if (veld.disabled || veld.type === 'hidden') continue;
    const k = kader(veld);
    if (!k || gezien.has(k)) continue; // radiogroep: één keer per groep
    gezien.add(k);
    if (!controleerVeld(veld) && !eerste) eerste = veld;
  }
  return eerste;
}

/** Zet `min` van een datumveld op vandaag + `dagen` (lokale tijd). */
export function zetMinDatum(veld: HTMLInputElement, dagen: number) {
  const d = new Date();
  d.setDate(d.getDate() + dagen);
  const iso = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  veld.min = iso;
}

export interface ValidatieOpties {
  /** Wordt opgeroepen als alles geldig is (het versturen zelf gebeurt hier). */
  bijGeldig?: (form: HTMLFormElement) => void;
  /** Wordt opgeroepen als er ongeldige velden zijn (na de markering, vóór de focus). */
  bijOngeldig?: (form: HTMLFormElement, eerste: Besturing) => void;
}

export function koppelValidatie(form: HTMLFormElement, opties: ValidatieOpties = {}) {
  form.noValidate = true;
  let geprobeerd = false;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    geprobeerd = true;
    const eerste = valideerFormulier(form);
    if (eerste) {
      opties.bijOngeldig?.(form, eerste);
      eerste.focus();
      return;
    }
    opties.bijGeldig?.(form);
  });

  const opnieuw = (event: Event) => {
    if (!geprobeerd) return;
    const veld = event.target as Besturing;
    if (veld.matches?.('input, select, textarea')) controleerVeld(veld);
  };
  form.addEventListener('input', opnieuw);
  form.addEventListener('change', opnieuw);
}
