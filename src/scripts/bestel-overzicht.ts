/**
 * Bestellingsoverzicht op /bestellen (S24): de lijst met thumbnails, de
 * opmerking en het totaal, in beide weergaven (glas-kaart vanaf 1024px en
 * de uitklapbare <details> op mobiel).
 *
 * Staat in een eigen module, zodat ook de paginaovergang (S34) het overzicht
 * kan vullen vóór de nieuwe pagina in beeld komt: dan kunnen de foto's uit
 * het mandje naar de thumbnails morphen. Een lijst die al klopt, wordt niet
 * opnieuw opgebouwd (dezelfde elementen blijven staan).
 */
import { leesMandje, leesOpmerking, mandjeRegels, subtotaal, type MandjeRegel } from './mandje';
import { formatPrijs } from '../lib/formaat';

const vanaf = (bedrag: number) => `vanaf ${formatPrijs(bedrag)}`;

function maakItem(r: MandjeRegel): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'overzicht__item';
  li.dataset.slug = r.slug;
  const img = document.createElement('img');
  img.src = r.product.foto;
  img.alt = r.product.fotoAlt;
  img.width = 56;
  img.height = 70;
  img.decoding = 'async';
  const tekst = document.createElement('div');
  const naam = document.createElement('p');
  naam.className = 'overzicht__naam';
  naam.textContent = r.product.naam;
  const detail = document.createElement('p');
  detail.className = 'overzicht__detail';
  detail.textContent = `${r.aantal} × ${vanaf(r.product.prijsVanaf)}`;
  tekst.append(naam, detail);
  li.append(img, tekst);
  return li;
}

/** Vult het overzicht in `pagina` ([data-bestellen]) en geeft de regels terug. */
export function vulBestelOverzicht(pagina: HTMLElement, regels: MandjeRegel[] = mandjeRegels(leesMandje())): MandjeRegel[] {
  const totaal = vanaf(subtotaal(regels));
  const opmerking = leesOpmerking().trim();
  const sleutel = JSON.stringify(regels.map((r) => [r.slug, r.aantal]));

  for (const lijst of pagina.querySelectorAll<HTMLUListElement>('[data-overzicht-lijst]')) {
    if (lijst.dataset.sleutel === sleutel) continue;
    lijst.dataset.sleutel = sleutel;
    lijst.replaceChildren(...regels.map(maakItem));
  }
  for (const p of pagina.querySelectorAll<HTMLElement>('[data-overzicht-opmerking]')) {
    p.hidden = !opmerking;
    p.textContent = opmerking ? `Opmerking: ${opmerking}` : '';
  }
  for (const dd of pagina.querySelectorAll('[data-overzicht-totaal]')) dd.textContent = totaal;
  const samenvatting = pagina.querySelector('[data-overzicht-samenvatting]');
  if (samenvatting) samenvatting.textContent = `Toon je bestelling – ${totaal}`;
  return regels;
}
