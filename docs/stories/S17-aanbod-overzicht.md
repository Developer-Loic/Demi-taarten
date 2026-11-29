# S17 – Aanbod: productoverzicht
Status: Klaar
Prioriteit: Must

**Als** bezoeker **wil ik** alle desserts op één pagina zien **zodat** ik rustig kan vergelijken en kiezen.

## Acceptatiecriteria
- [ ] Gegeven ik open `/aanbod`, dan zie ik een poederroze paginakop met eyebrow "AANBOD", `h1` "Onze *lekkernijen*", een korte intro en een strikje.
- [ ] Daaronder staan alle producten uit de collectie als productkaarten (S09); het aantal kaarten is gelijk aan het aantal producten in de data.
- [ ] Elke kaart heeft een `id` gelijk aan de product-slug; gegeven ik open `/aanbod#[slug]`, dan scrolt de pagina naar die kaart (niet verborgen onder de sticky header: `scroll-margin-top` ≥ hoogte header).
- [ ] De allergenen-knop op elke kaart opent het allergenenpaneel (S10) van dat product.
- [ ] Na het raster staat een glas-kaart "Iets anders in *gedachten*?" met de tekst "Ik maak ook desserts op maat voor jouw gelegenheid." en een primaire knop "Contacteer me" naar `/contact`.
- [ ] Daarna volgen de CTA-band (S12, "Bestel op maat") en de footer.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px 3 kolommen; op 375px 1 kolom (2 kolommen vanaf 480px); de paginakop is compacter op mobiel.

## Design-notities
- design.md §7.2 Aanbod, §6.4 Productkaart (grid), §6.5 Glas-infokaart, §6.10 CTA-band.
- Wireframes: tabblad **Aanbod**.

## Buiten scope
- Filterchips en filteren (S18).
- Filteranimatie (S38).

## Beslissingen
- Nieuw component `src/components/Paginakop.astro` (eyebrow, `h1` via `SectieTitel` met accentwoord, optionele intro, optioneel strikje; poederroze, gecentreerd). Ook gebruikt door Galerij (S19). Mobiel 32px padding boven/onder, vanaf 768px 64/48px. Het is een `<div>` (geen `<header>`), zodat er geen tweede header-element op de pagina staat.
- Raster: de globale `.productraster` (S09) met alle producten uit `getCollection('producten')` (volgorde van de collectie). Elk `<li>` krijgt `data-categorie`, `data-vegan` en `data-glutenvrij` voor het filteren (S18). Boven het raster staat een visueel verborgen `h2` "Alle desserts", zodat de productnamen (`h3`) onder een kop hangen.
- Ankers `/aanbod#[slug]`: `html` heeft al `scroll-padding-top` = headerhoogte + 16px (S05, B1). De kaart krijgt daarbovenop `scroll-margin-top: var(--filterbalk-h)` voor de plakkende filterbalk van S18 (samen dus ruim meer dan de headerhoogte). De test controleert dat de kaart na de sprong onder header en filterbalk begint.
- Het anker `#allergenen` (footerlink, S07) blijft bestaan: een korte sectie "Allergenen" met uitleg tussen het raster en de glas-kaart. De oude voorlopige tekst is weg.
- Glas-kaart "Iets anders in *gedachten*?": `.glass` met `--sh-1` (het glas-effect is op de effen achtergrond anders onzichtbaar), titel `h2`, tekst en primaire knop "Contacteer me" → `/contact`. Vanaf 768px tekst links en knop rechts (wireframe), daaronder de knop op volle breedte.
- CTA-band: `CtaBand` met de standaardtekst ("Iets speciaals in *gedachten*?" → "Bestel op maat", `/bestellen`).
- Tests aangepast: `tests/S04-basislayout.spec.ts` en `tests/S06-mobiel-menu.spec.ts` verwachten op `/aanbod` nu de h1 "Onze lekkernijen".
- Tests: `tests/S17-aanbod-overzicht.spec.ts`.
