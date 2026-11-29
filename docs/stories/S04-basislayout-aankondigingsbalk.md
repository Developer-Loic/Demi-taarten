# S04 – Basislayout, paginaroutes en aankondigingsbalk
Status: Klaar
Prioriteit: Must

**Als** bezoeker **wil ik** op elke pagina dezelfde opbouw en bovenaan een korte boodschap over bestellen **zodat** ik meteen weet dat ik minstens 3 dagen op voorhand moet bestellen.

## Acceptatiecriteria
- [ ] Er is één gedeelde layout (bv. `src/layouts/BaseLayout.astro`) met `<html lang="nl-BE">`, een `<title>` per pagina, `<meta name="viewport">` en de globale stijlen uit S02.
- [ ] De routes `/`, `/aanbod`, `/galerij`, `/winkelmandje`, `/bestellen`, `/over-mij` en `/contact` bestaan en geven status 200; elke pagina gebruikt de gedeelde layout en heeft voorlopig een `h1` met de paginanaam.
- [ ] Gegeven een pagina, dan bevat de layout de volgorde: skiplink → aankondigingsbalk → header-plek → `<main id="inhoud">` → footer-plek.
- [ ] Gegeven een toetsenbordgebruiker, wanneer die als eerste op Tab drukt, dan verschijnt een zichtbare skiplink "Naar de inhoud" en springt Enter naar `<main>`.
- [ ] De aankondigingsbalk is volle breedte, achtergrond groen `#1F3D36`, 36px hoog, crème tekst in label-stijl, gecentreerd, met een klein lichtroze hartje/strikje dat `aria-hidden="true"` heeft.
- [ ] De tekst van de balk komt uit de site-instellingen (S03) en is standaard "BESTEL MINSTENS 3 DAGEN OP VOORHAND".
- [ ] Er is een herbruikbaar logo-component (tekstlogo "Demi" in Parisienne framboos + "TAARTEN & DESSERTS" in Jost kapitalen) met een header-, footer- en op-groen-variant.
- [ ] Werkt op mobiel (375px) en desktop (1280px): de balktekst past op één regel of loopt netjes over zonder horizontale scroll (`document.documentElement.scrollWidth <= 375`).

## Design-notities
- design.md §5 Logo, §6.1 Aankondigingsbalk, §7 Layout per pagina (algemene volgorde), §10 Toegankelijkheid.
- Wireframes: bovenkant van elk tabblad (`annbar` + header).

## Buiten scope
- Navigatie en mandje-icoon (S05, S06).
- Footer-inhoud (S07).
- SVG-versie van het logo en favicon (S44).

## Beslissingen
- `BaseLayout.astro` bevat nu de vaste opbouw: skiplink → `Aankondigingsbalk` → `Header` → `<main id="inhoud" tabindex="-1">` → `Footer`. Pagina's leveren enkel de inhoud van `<main>` (de stijlgids gebruikt daarom een `<div class="stijlgids">` in plaats van een eigen `<main>`). `tabindex="-1"` zorgt dat de skiplink de focus echt naar `<main>` verplaatst; `main:focus` toont geen kader.
- Header (S05) en footer (S07) zijn in dezelfde ronde gebouwd en vullen meteen de header- en footer-plek.
- Extra opdracht van de tester: `aankondiging` in `src/config/site.ts` wordt opgebouwd uit `minBestelTermijnDagen` ("Bestel minstens {n} dagen op voorhand", met "dag" bij 1). De tekst staat in gewone schrijfwijze in de instellingen; de balk zet hem via de label-stijl (`text-transform: uppercase`) in kapitalen. `minBestelTermijnDagen` staat nu als constante bovenaan het bestand (getypeerd als `number`) en wordt in `site` opgenomen.
- Het hartje in de balk is een SVG (11px, lichtroze, `aria-hidden`), geen ♥-teken, zodat schermlezers het niet voorlezen. De balk heeft `min-height: 36px` (op desktop precies 36px); op smalle schermen mag de tekst netjes overlopen naar een tweede regel.
- De h1 van de startpagina blijft voorlopig "Demi-taarten" (de naam van de site); de andere pagina's hebben de paginanaam als h1 en een korte voorlopige zin (`.pagina-voorlopig`).
- `/aanbod` heeft al een korte uitleg over allergenen met anker `#allergenen`, waar de footerlink "Allergenen" (S07) naar verwijst.
- Nieuwe componenten: `src/components/Logo.astro` (varianten `header`, `footer`, `op-groen`; optionele `href`), `src/components/Icoon.astro` (lijn-iconen naar Lucide plus een eigen strikje en hartje, altijd `aria-hidden`) en `src/components/Aankondigingsbalk.astro`. De logovarianten staan ter controle op `/stijlgids`.
- Logomaten: header "Demi" 30px (mobiel) / 40px (desktop), zodat het logo binnen 44px resp. 56px hoogte blijft; footer 56px / 72px.
- In Astro krijgen klassen die aan een kindcomponent worden doorgegeven de scoped stijl van de ouder niet. Daarom gebruiken die selectors `:global(...)` binnen een scoped ouderselector.
- Tests: `tests/S04-basislayout.spec.ts`.
