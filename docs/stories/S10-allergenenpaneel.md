# S10 – Allergenenpaneel
Status: Klaar
Prioriteit: Must

**Als** klant met een allergie **wil ik** per dessert de ingrediënten en allergenen kunnen openen **zodat** ik veilig kan kiezen wat ik bestel.

## Acceptatiecriteria
- [ ] Gegeven een productkaart, dan heeft de allergenen-knop `aria-expanded="false"`, `aria-controls="allergenen-[slug]"` en een klikvlak van minstens 44px hoog.
- [ ] Gegeven ik klik op de allergenen-knop, dan opent een `<dialog>` (modaal) met de productnaam als titel, een strikje-scheider, de sectie INGREDIËNTEN, BEVAT, BEVAT NIET, de sporen-melding en een tekstlink "Stel een vraag" naar `/contact?onderwerp=allergieen`; `aria-expanded` wordt `true`.
- [ ] In de ingrediëntenlijst staan ingrediënten die een allergeen zijn **vet** (`<strong>` of `<b>`).
- [ ] BEVAT toont enkel de allergenen van dat product, elk met lijn-icoon in een framboos cirkel + naam; BEVAT NIET toont de overige van de 14 EU-allergenen, gedempt (nude/50%). Samen zijn het altijd exact 14 items in de vaste volgorde uit §6.6.
- [ ] Elk allergeen heeft zichtbare tekst; het icoon heeft `aria-hidden="true"`.
- [ ] Gegeven een product met `sporen`, dan staat er "Kan sporen bevatten van: …" met die allergenen; altijd staat de zin "Alles wordt gemaakt in een keuken waar ook noten en gluten gebruikt worden. Vraag gerust bij twijfel."
- [ ] Gegeven het paneel is open, wanneer ik op Esc druk, op × klik of op de overlay naast het paneel klik, dan sluit het en krijgt de allergenen-knop opnieuw focus; `aria-expanded` wordt `false`.
- [ ] Bij openen krijgt de titel van het paneel de focus.
- [ ] Achter het paneel ligt een overlay in chocolade met 30% opacity; het paneel heeft glas-effect, `--r-lg` en `--sh-3`.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px staat het paneel rechts als zijpaneel van 420px breed, volle hoogte, met iconen in 4 kolommen; op 375px is het een bottom sheet van max. 85% schermhoogte met afgeronde bovenhoeken, sleepgreepje en iconen in 3 kolommen; de inhoud scrolt binnen het paneel.

## Design-notities
- design.md §6.6 Allergenen-knop + paneel (opbouw, 14 allergenen, raster), §4 Glas-effect, §10 Toegankelijkheid.
- Wireframes: tabblad **Allergenen-paneel** (desktop én mobiel).
- Aanname: zijpaneel/bottom sheet (open vraag 11 in design.md nog niet beantwoord).

## Buiten scope
- Schuif-animaties, gestaffelde iconen en draaiend "i"-icoon (S39).
- Naar beneden vegen om te sluiten (S39).

## Beslissingen
- `src/components/AllergenenPaneel.astro` maakt per product een `<dialog id="allergenen-{slug}">`. `ProductCard` zet het paneel direct na de kaart (niet erin), zodat de container query van de kaart er geen invloed op heeft. De kaart en het paneel delen de slug via `aria-controls`.
- Openen: één klikluisteraar op `document` voor alle `[data-allergenen-knop]`, die het paneel zoekt via `aria-controls` en `showModal()` gebruikt. Zo werkt het ook voor kaarten die later bijkomen. Bij openen krijgt de titel (`h2`, `tabindex="-1"`, zonder outline) de focus. Bij sluiten (Esc via het native `cancel`, ×, of overlay) zet het `close`-event `aria-expanded="false"` en krijgt de knop weer de focus.
- Overlay-klik: een klik op de `<dialog>` zelf met coördinaten buiten zijn kader (= het `::backdrop`). Zo sluit een klik op de scrollbalk van het paneel het niet.
- Opbouw: titel (Cormorant 26px) + ×, strikje-scheider (links uitgelijnd), `h3`-labels INGREDIËNTEN, BEVAT, BEVAT NIET, sporen-melding met i-icoon, tekstlink "Stel een vraag". Ingrediënten met een allergeen staan in `<strong>`; het eerste ingrediënt krijgt een hoofdletter.
- BEVAT en BEVAT NIET zijn twee lijsten in de vaste EU-volgorde uit `src/data/allergenen.ts` (samen altijd 14). Heeft een product geen allergenen, dan staat er bij BEVAT "Geen van de 14 allergenen.".
- "Gedempt" bij BEVAT NIET: enkel de icooncirkel staat in nude op 50% opacity. De naam blijft cacao (5,9:1), omdat het belangrijke informatie is die leesbaar moet blijven (§10). Allergenen bij BEVAT: framboos rand en icoon op poederroze, naam in chocolade.
- De 14 lijn-iconen zijn eigen SVG's in `src/components/AllergeenIcoon.astro` (28px in een cirkel van 44px), altijd `aria-hidden`.
- Sporen worden in kleine letters opgesomd ("Kan sporen bevatten van: noten.").
- Zijpaneel vanaf 768px (ook op tablet, niet pas op 1024px), volle hoogte, 420px, `--r-lg` aan de linkerhoeken. Daaronder een bottom sheet (`max-height: 85dvh`, afgeronde bovenhoeken, greepje). Het paneel zelf scrolt (`overflow-y: auto; overscroll-behavior: contain`).
- Zolang er een modale dialog open is, scrolt de pagina niet (`html:has(dialog[open]:modal) { overflow: hidden }` in `global.css`).
- Glas-effect zoals `.glass` (rgba .72 + blur 12px), met dezelfde fallback.
- Geen animaties (S39).
- Tests: `tests/S10-allergenenpaneel.spec.ts`, op de kaarten van `/stijlgids`.
