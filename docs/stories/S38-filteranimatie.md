# S38 – Filteranimatie op Aanbod en Galerij
Status: Klaar
Prioriteit: Could

**Als** bezoeker **wil ik** dat kaarten en foto's vloeiend herschikken als ik filter **zodat** ik zie wat er wegvalt en wat blijft.

## Acceptatiecriteria
- [ ] Gegeven ik kies een filter op `/aanbod` of `/galerij`, dan faden items die verdwijnen uit met `scale(0.95)` (200ms, `--ease-in`) en schuiven de overblijvende items naar hun nieuwe plek (400ms, `--ease-in-out`) via FLIP of `document.startViewTransition` met een `view-transition-name` per item.
- [ ] Items die terugkomen faden in op hun plek.
- [ ] De actieve filterchip krijgt een framboos "pill"-indicator die vloeiend naar de gekozen chip schuift (350ms, `--ease-in-out`).
- [ ] Na de animatie is het resultaat gelijk aan dat van S18/S19 (zelfde zichtbare items, zelfde `aria-live`-melding); snel na elkaar klikken eindigt altijd in de juiste staat (Playwright: 5 snelle klikken, daarna juiste items zichtbaar).
- [ ] Gegeven `prefers-reduced-motion: reduce`, dan wisselen de items meteen zonder schuiven.
- [ ] Werkt op mobiel (375px) en desktop (1280px): de pill-indicator volgt ook in de horizontaal scrollbare chipbalk op 375px en de gekozen chip scrolt in beeld.

## Design-notities
- design.md §8.5 Filteren, §8.4 Filterchips (pill-indicator).
- Wireframes: tabblad **Aanbod** (notitie "Bij filteren schuiven kaarten vloeiend naar hun nieuwe plek"), tabblad **Galerij**.

## Buiten scope
- Nieuwe filteropties.

## Beslissingen
- Gekozen voor FLIP met de Web Animations API in plaats van `document.startViewTransition`. Die same-document overgang voert de update asynchroon uit, waardoor de pagina (en de tests van S18/S19) even een oude staat tonen en snelle klikken door elkaar lopen. Met FLIP wordt de filter meteen en synchroon toegepast; daarna beweegt alles van de oude naar de nieuwe plek. Een nieuwe klik breekt de lopende animatie af.
- Verdwijnende items: een niet-bedienbare kopie (`inert`, `aria-hidden`, zonder id's en dialogen) op de oude plek fadet uit met scale(0.95). Terugkerende items faden in (300ms, 120ms vertraging). Blijvende items schuiven (400ms).
- Pill: een framboos laag (`span.filterbalk__pill`) per keuzegroep, die met `clip-path: inset(… round 999px)` van de vorige naar de gekozen chip schuift (350ms). Tijdens het schuiven zijn de chips transparant; daarna krijgt de gekozen chip zijn eigen vulling terug en verdwijnt de pill.
- De gekozen chip scrolt (zacht) naar het midden van de chipbalk, ook bij laden met een filter in de URL (zonder animatie).
- Beperkte beweging: alles meteen.
