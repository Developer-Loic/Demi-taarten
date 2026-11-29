# S37 – Hover- en tik-effecten
Status: Klaar
Prioriteit: Should

**Als** bezoeker **wil ik** dat knoppen, kaarten en links zacht reageren als ik eroverheen ga of erop tik **zodat** de site levendig voelt en ik zie wat klikbaar is.

## Acceptatiecriteria
- [ ] **Productkaart:** bij hover stijgt de kaart `translateY(-6px)` en gaat de schaduw van `--sh-1` naar `--sh-2` (350ms `--ease-out`); de foto zoomt binnen de kaart naar `scale(1.06)` (600ms) zonder buiten de afgeronde hoeken te komen; een klein strikje-icoon fadet in rechtsboven op de foto.
- [ ] **Primaire knop:** bij hover lift `translateY(-2px)` + `--sh-2` (200ms); bij `:active` `scale(0.97)` (120ms).
- [ ] **Secundaire knop:** bij hover vult de achtergrond zich van links naar rechts met framboos (pseudo-element `scaleX(0 → 1)`, 300ms) en wordt de tekst crème; de tekst blijft leesbaar tijdens de overgang.
- [ ] **Pijltjes** in knoppen ("Bestel nu →", "Verder naar bestellen →") schuiven 4px naar rechts bij hover.
- [ ] **Menu-item:** de onderlijn groeit vanuit het midden (`scaleX`, 250ms); **tekstlink:** onderlijn wordt dikker en framboos (200ms).
- [ ] **Filterchips:** poederroze achtergrond bij hover (200ms).
- [ ] **Adresvelden op Bestellen** schuiven zacht open/dicht bij wisselen tussen Afhalen en Leveren (`grid-template-rows`, 300ms).
- [ ] Dezelfde effecten verschijnen ook bij toetsenbordfocus waar zinvol (`:focus-visible` op knoppen en kaarten-links), naast de focus-outline.
- [ ] Op touch-toestellen (`@media (hover: none)`) is er geen hover-lift; in plaats daarvan krimpt een kaart kort naar `scale(0.98)` bij tikken (`:active`, 120ms).
- [ ] Enkel `transform`, `opacity` en kleuren worden geanimeerd.
- [ ] Werkt op mobiel (375px) en desktop (1280px): visuele controle van alle effecten met muis op 1280px en met tik-emulatie op 375px.

## Design-notities
- design.md §8.4 Hover-effecten, §8.1 Motion-tokens.
- Wireframes: gele notitie "Hover: foto zoomt licht + roze laag" (Instagram, tabblad **Home**); knoppen en kaarten op alle tabbladen.

## Buiten scope
- Schuivende pill-indicator van filterchips (S38).
- Hover op Instagram-tegels en galerijfoto's (al in S11/S19).

## Beslissingen
- Kaart: lift en schaduw ook bij `:focus-visible` op de productnaam-link (via `:has()`). De zoom zit op de foto binnen `.productkaart__foto` (`overflow: hidden`). Het strikje rechtsboven is een nieuw `span.productkaart__strik`.
- Touch (`hover: none`): geen lift, `:active` scale(0.98) in 120ms.
- Secundaire knop: een framboos `::before` achter de tekst (`isolation: isolate`, z-index −1). De tekstkleur wisselt in 200ms naar crème, terwijl de vulling (300ms) loopt. De oude poederroze hover is vervangen.
- Primaire knop: lift enkel met `hover: hover` of focus; `:active` scale(0.97).
- Menu-item: de onderlijn (`::after`) groeit vanuit het midden. Bij het actieve item neemt de schuivende indicator (S33) die rol over.
- Adres op Bestellen: `div.adres-klap` rond de fieldset (`grid-template-rows: 0fr → 1fr`, 300ms). Na het dichtklappen wordt het fieldset weer `hidden` (toegankelijkheid en validatie van S23 blijven gelijk).
- Beperkte beweging: geen lift, zoom of schuivende pijl; enkel kleurwissel.
