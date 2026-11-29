# S05 – Header met desktopnavigatie
Status: Klaar
Prioriteit: Must

**Als** bezoeker **wil ik** een duidelijke header met menu, Instagram en mandje **zodat** ik altijd weet waar ik ben en snel naar elke pagina kan.

## Acceptatiecriteria
- [ ] Gegeven een scherm ≥ 1024px, dan toont de header links het logo (link naar `/`), in het midden de menu-items HOME · AANBOD · GALERIJ · BESTELLEN · OVER MIJ · CONTACT (Jost 500, 13px, kapitalen, letter-spacing .18em) en rechts een Instagram-icoonknop en een mandje-icoonknop.
- [ ] Gegeven ik ben op `/aanbod`, dan heeft het menu-item AANBOD `aria-current="page"` en een framboos lijntje van 2px eronder; andere items niet. Dit klopt voor elke pagina; op `/winkelmandje` is geen menu-item actief.
- [ ] Het mandje-icoon is een link naar `/winkelmandje` met toegankelijke naam (bv. "Winkelmandje, 0 items") en een ronde teller-badge (framboos, crème cijfer); bij 0 items is de badge verborgen.
- [ ] De Instagram-link opent de URL uit de site-instellingen in een nieuw tabblad (`target="_blank" rel="noopener"`) en heeft een toegankelijke naam.
- [ ] Gegeven ik scrol meer dan 80px naar beneden, dan krijgt de header een klasse/staat "compact": hoogte van ca. 96px naar ca. 68px, glas-effect en schaduw `--sh-1`; terug naar boven scrollen haalt dit weer weg.
- [ ] De header blijft bovenaan plakken (`position: sticky`) tijdens het scrollen.
- [ ] Iconknoppen hebben een klikvlak van minstens 44×44px en een zichtbare focus-outline (2px framboos, offset 3px).
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px staat alles op één rij zonder overlapping; op 375px is het desktopmenu verborgen (zie S06).

## Design-notities
- design.md §6.2 Header/navigatie (desktop), §6.3 Icoonknop en focus, §4 Glas-effect.
- Wireframes: header bovenaan elk tabblad (`hdr`: logo, nav, iconen met badge "2"), actieve pagina via `data-cur`.

## Buiten scope
- Mobiel menu (S06).
- Hover-animatie van het menulijntje en schuivende nav-indicator (S37, S33).
- Echte mandje-telling (S29); hier enkel de badge die een getal kan tonen.

## Beslissingen
- Header in `src/components/Header.astro`, menu-items en de hulpfunctie `isActief()` in `src/config/navigatie.ts` (gedeeld met het mobiele menu en de footer). Home is enkel actief op `/`; andere items ook op onderliggende paden. Afsluitende slashes worden genegeerd.
- Indeling met een grid `1fr auto 1fr`: logo links, menu exact in het midden, iconen rechts.
- Menu-items zijn vast 13px (niet het vloeiende `--fs-label`), zoals §6.2 vraagt. Het actieve lijntje is een `::after` van 2px framboos met `transform: scaleX(1)`; niet-actieve items hebben `scaleX(0)`, zodat de hover-animatie (S37) en de schuivende indicator (S33) erop kunnen voortbouwen. Bij hover wordt enkel de tekstkleur framboos.
- Sticky en compact: een buitenste `div.header-plek` is `position: sticky` en houdt de volle hoogte (96px desktop, 64px mobiel) vast; enkel de `<header>` binnenin krimpt (naar 68px desktop, 56px mobiel). Zo verspringt de inhoud niet en kan de header niet blijven flikkeren rond de grens van 80px. De plek zelf laat klikken door (`pointer-events: none`), de header vangt ze op. Een klein script zet de klasse `is-compact` bij `scrollY > 80`. De overgang duurt 300ms met `--ease-out` (§8.8); het glas-effect heeft dezelfde `@supports`-fallback als `.glass`.
- Mobiele hoogtes (64px → 56px) zijn een eigen keuze; het design noemt enkel de desktopwaarden.
- Mandje: link met `aria-label` "Winkelmandje, {n} items" ("item" bij 1). De badge (pil, min. 18×18px, framboos met crème cijfer) is `aria-hidden`, omdat het aantal al in de naam staat, en heeft `hidden` bij 0. De header krijgt een prop `mandjeAantal` (standaard 0); de echte telling volgt in S29.
- Iconen naar Lucide (instagram, shopping-bag als mandje). `.icoonknop` (cirkel 44×44px, hover poederroze) staat in `global.css`, omdat ook latere componenten hem gebruiken. De focusstijl komt van de globale `:focus-visible` (2px framboos, offset 3px).
- De Instagram-link heeft `rel="noopener"` en de naam "Instagram @demi.taarten (opent in een nieuw tabblad)". Onder 1024px is dat icoon verborgen, zoals in de wireframe; Instagram staat dan in het mobiele menu.
- Tests: `tests/S05-header-desktop.spec.ts`. De test voor de indeling op ≥1024px draait enkel in het desktop-project.
- B1 opgelost: `html { scroll-padding-top: calc(var(--header-h) + 16px) }`, dus 80px op mobiel en 112px vanaf 1024px. De headerhoogtes (`--header-h`, `--header-h-compact`) staan daarvoor nu op `:root` in `global.css`, de header gebruikt dezelfde variabelen. Bewust de volle hoogte (niet de compacte): een doel vlak bij de top geeft een scrollpositie ≤ 80px, waarbij de header nog niet compact is (96px). Met de volle hoogte staat elk doel altijd onder de header; bij een compacte header is er wat meer lucht (44px op desktop). Tests: `tests/S05-header-ankers.spec.ts`.

## Bugs (tester, 2026-11-29)
- **B1 – Sticky header bedekt ankerdoelen (en de inhoud na de skiplink).** Er is geen `scroll-padding-top` (of `scroll-margin-top`) voor de sticky header. Daardoor schuift de browser een ankerdoel tot helemaal bovenaan het venster, onder de header.
  - Reproduceren (375×812): open `/`, tik in de footer op **Allergenen** → `/aanbod#allergenen`. De titel "Allergenen" staat op `top ≈ 0px` en zit volledig onder de compacte header (onderkant 56px). Je ziet hem niet.
  - Reproduceren (1280×800, lange pagina): Tab → Enter op "Naar de inhoud". De `h1` staat op `top 64px`, terwijl de compacte header tot 68px loopt: de bovenkant van de titel raakt de header of zit er net onder.
  - Verwacht: een ankerdoel en `<main>` staan onder de header, met wat lucht. Voorstel: `html { scroll-padding-top: <hoogte compacte header + marge> }`, voor mobiel en desktop apart.
  - Gevolg: elke latere ankerlink (S10, S17, …) heeft hetzelfde probleem. Voeg een test toe die nagaat dat een ankerdoel onder de onderkant van de header begint.
  - **Status: opgelost door developer (2026-11-29), te hertesten.** Zie Beslissingen en `tests/S05-header-ankers.spec.ts`.
  - **Hertest (tester, 2026-11-29): opgelost.** 375px: footerlink Allergenen → titel op 80px, header tot 56px. 1280px: `/aanbod#allergenen` → titel op 185px, header tot 68px. Skiplink op 375 en 1280px: `h1` onder de header.
