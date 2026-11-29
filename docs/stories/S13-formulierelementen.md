# S13 – Formulierelementen
Status: Klaar
Prioriteit: Must

**Als** bezoeker **wil ik** formulieren die duidelijk en prettig in te vullen zijn **zodat** ik zonder frustratie kan bestellen of een vraag stellen.

## Acceptatiecriteria
- [ ] Er zijn herbruikbare componenten voor tekstveld, e-mail, telefoon, datum, select, textarea, checkbox en keuzekaartjes (radiogroep).
- [ ] Elk veld heeft een zichtbaar `<label>` boven het veld (Jost 500, 14px), gekoppeld via `for`/`id`; verplichte velden tonen "*" en hebben voor schermlezers de tekst "(verplicht)" en het attribuut `required`.
- [ ] Velden hebben `--c-surface` als achtergrond, 1.5px rand nude, `--r-sm`, hoogte 48px (textarea hoger), tekstgrootte 16px.
- [ ] Gegeven een veld krijgt focus, dan wordt de rand framboos met een zachte ring `0 0 0 4px rgba(158,74,90,.15)`.
- [ ] Gegeven een veld is ongeldig na versturen, dan wordt de rand kersrood `#A3302F`, staat er een foutmelding eronder (14px, met icoon), gekoppeld via `aria-describedby`, en heeft het veld `aria-invalid="true"`.
- [ ] Keuzekaartjes zijn echte radioknoppen (bedienbaar met pijltjestoetsen); de gekozen optie heeft een framboos rand, poederroze achtergrond en een vinkje.
- [ ] Er is een succesmelding-component (glas-kaart, pistache-groene tekst, strikje) met `role="status"`.
- [ ] Er is één gedeelde verstuur-hulpfunctie (bv. `verstuurFormulier(soort, gegevens)`): als in de site-instellingen een formulier-eindpunt staat, verstuurt ze de gegevens met een `POST`-verzoek en geeft ze succes of fout terug; als het eindpunt leeg is, opent ze een `mailto:`-link naar het e-mailadres uit de instellingen, met onderwerp en gegevens in de mailtekst. Een Playwright-test met een onderschept eindpunt (`page.route`) controleert beide uitkomsten: succes (200) en fout (500).
- [ ] Alle elementen staan op `/stijlgids`, inclusief een fout- en succesvoorbeeld.
- [ ] Werkt op mobiel (375px) en desktop (1280px): velden zijn volle breedte op 375px; op iOS-breedte zoomt de browser niet in bij focus (tekst ≥ 16px).

## Design-notities
- design.md §6.8 Formulieren, §2 (`--c-error`, `--c-success`), §10.
- Wireframes: tabbladen **Bestellen** (`.field`, `.choice`) en **Contact**.

## Buiten scope
- De echte formulieren (S23, S27) en de bevestigingsstaat na bestellen (S25).
- De keuze van een concrete formulierdienst (open aanname).
- Strikje-tekenanimatie bij succes (S25).

## Beslissingen
- Componenten in `src/components/formulier/`: `Invoerveld.astro` (type `text`, `email`, `tel` of `date`; e-mail en telefoon krijgen standaard `autocomplete` en `inputmode`), `Keuzelijst.astro` (select met een lege eerste optie "Maak een keuze"), `Tekstvak.astro` (textarea, min. 144px hoog), `Vinkvak.astro` (checkbox; het label staat naast het vakje en mag een link bevatten), `Keuzekaartjes.astro` (radiogroep in een `<fieldset>` met `<legend>`) en `Succesmelding.astro`. Hulpcomponenten: `VeldLabel.astro` en `VeldMeldingen.astro`; id's via `src/lib/veld.ts` (`{id}-hulp`, `{id}-fout`).
- Gemeenschappelijke props: `label`/`legende`, `naam` (= `name`, ook standaard-id), `id`, `verplicht`, `hulptekst`, `fout` (toont de fout meteen, bv. bij server-side rendering) en `foutLeeg` (eigen melding bij een leeg verplicht veld, bv. "Vul je naam in."). Overige attributen worden doorgegeven.
- Verplicht: zichtbaar framboos "\*" (`aria-hidden`) + visueel verborgen " (verplicht)", plus `required`. De toegankelijke naam wordt zo bv. "Naam (verplicht)".
- Stijlen staan globaal in `src/styles/formulieren.css` (geïmporteerd in `global.css`), omdat foutmeldingen ook door JavaScript worden toegevoegd. Bij focus: `outline: none`, framboos rand en de ring uit §6.8 in plaats van de standaard-outline. Bij een ongeldig veld wordt rand en ring kersrood.
- Validatie in de browser: `src/scripts/formulier.ts` → `koppelValidatie(form, { bijGeldig })` zet `novalidate`, controleert bij versturen met de ingebouwde validatie van de browser en toont Nederlandse meldingen (leeg, e-mail, telefoon, datum te vroeg/laat). Ongeldig: `aria-invalid="true"`, melding (kersrood, 14px, fout-icoon) onder het veld, gekoppeld via `aria-describedby` (een hulptekst blijft gekoppeld). De focus gaat naar het eerste ongeldige veld. Na de eerste poging wordt elk veld opnieuw gecontroleerd bij `input`/`change`. Losse functies: `toonFout`, `wisFout`, `valideerFormulier`, `zetMinDatum` (min = vandaag + N dagen, in de browser, zodat de datum niet veroudert sinds de build).
- Keuzekaartjes: de echte `<input type="radio">` ligt onzichtbaar (opacity 0) over het hele kaartje. Klikken, Tab en pijltjestoetsen werken dus zoals bij gewone radioknoppen. Gekozen en focus via `:has()`: framboos rand, poederroze achtergrond, gevuld framboos vinkje, en een outline bij toetsenbordfocus. Hover enkel op apparaten met een muis.
- Checkbox: eigen stijl (`appearance: none`, 24px, framboos met crème vinkje), met een klikvlak van 44px hoog via het label.
- Succesmelding: `.glass` + pistache-tekst + lichtroze strikje, `role="status"`, optioneel `verborgen`.
- Verstuur-hulpfunctie `src/scripts/verstuur-formulier.ts` → `verstuurFormulier(soort, gegevens, opties?)`:
  - eindpunt (`site.formulierEindpunt`) ingevuld → `POST` met JSON (`{ soort, onderwerp, ...gegevens }`, `Accept: application/json`, werkt met o.a. Formspree). Geeft `{ ok: true, via: 'post', status }` of `{ ok: false, via: 'post', status?, fout }` terug, ook bij een netwerkfout.
  - eindpunt leeg → `mailto:{site.contact.email}?subject=…&body=…` (één regel "sleutel: waarde" per gegeven; lijsten met komma's) en `{ ok: true, via: 'mailto', url }`.
  - De opties `eindpunt`, `email` en `openMailto` dienen voor tests en uitzonderingen. Daarnaast: `formulierGegevens(form)` en `maakMailto()`.
- Op `/stijlgids` staat een voorbeeldformulier (verstuurt niets; bij een geldig formulier verschijnt de succesmelding), een vast foutvoorbeeld en een vast succesvoorbeeld. Enkel daar staat `window.demiVerstuurFormulier`, zodat de Playwright-test de hulpfunctie kan oproepen met een onderschept eindpunt (`page.route`, 200 en 500).
- Aandachtspunt voor S43: de nude rand (§6.8) op wit-room haalt geen 3:1 niet-tekstcontrast. We volgen hier het design; de focus- en foutstaat zijn wel duidelijk.
- Tests: `tests/S13-formulierelementen.spec.ts`.
