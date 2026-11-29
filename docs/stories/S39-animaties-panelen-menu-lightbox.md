# S39 – Animaties voor allergenenpaneel, mobiel menu en lightbox
Status: Klaar
Prioriteit: Could

**Als** bezoeker **wil ik** dat panelen en menu's zacht open- en dichtschuiven **zodat** ik begrijp waar ze vandaan komen en het niet "springt".

## Acceptatiecriteria
- [ ] **Allergenenpaneel – desktop:** de overlay fadet van 0 naar 30% (300ms); het paneel schuift in van `translateX(100%)` naar 0 (450ms, `--ease-out`) en bij sluiten terug naar rechts (300ms, `--ease-in`).
- [ ] **Allergenenpaneel – mobiel:** de bottom sheet schuift op van `translateY(100%)` naar 0 (450ms); naar beneden vegen over het sleepgreepje of de kop (meer dan ca. 80px) sluit het paneel.
- [ ] **Inhoud van het paneel:** titel en strikje faden in (+100ms), daarna de allergenen-iconen één voor één (stagger 40ms, `scale 0.8 → 1` + fade, 250ms, `--ease-spring`), eerst die van "Bevat".
- [ ] Het "i"-icoon in de allergenen-knop draait 180° bij openen en terug bij sluiten (300ms).
- [ ] Animatie van `<dialog>` gebeurt met `@starting-style` + `transition-behavior: allow-discrete` waar ondersteund, met een klasse-gebaseerde fallback; sluiten wacht tot de animatie klaar is voor `dialog.close()`.
- [ ] **Mobiel menu:** de overlay opent met een `clip-path: circle()` vanuit het hamburger-icoon (500ms, `--ease-in-out`), de links komen gestaffeld binnen (60ms per item) en het hamburger-icoon morpht naar ×.
- [ ] **Lightbox:** de aangeklikte foto groeit vanuit zijn tegel naar groot (`document.startViewTransition`, 450ms, `--ease-out`) en krimpt bij sluiten terug naar de tegel; zonder ondersteuning opent hij gewoon.
- [ ] Focusgedrag uit S06, S10 en S20 blijft ongewijzigd (focus naar titel, terug naar knop/foto bij sluiten).
- [ ] Gegeven `prefers-reduced-motion: reduce`, dan verschijnen paneel, menu en lightbox met enkel een fade van 150ms.
- [ ] Werkt op mobiel (375px) en desktop (1280px): zijpaneel op 1280px, bottom sheet met veeggebaar op 375px (touch-emulatie), menu-animatie op 375px.

## Design-notities
- design.md §8.7 Allergenen-paneel openen, §8.8 Mobiel menu, §8.2 Galerij-lightbox, §8.9.
- Wireframes: tabblad **Allergenen-paneel** (notitie "Desktop: schuift van rechts in · Mobiel: schuift van onder op"), tabblad **Galerij** (lightbox).

## Buiten scope
- Nieuwe inhoud in paneel, menu of lightbox.

## Beslissingen
- Paneel en menu: `@starting-style` + `transition-behavior: allow-discrete`, met de klassen `is-start` (fallback) en `is-sluiten`. Sluiten zet eerst `is-sluiten` en roept `close()` pas aan na `transitionend` (met een vangnet-timer). Esc (`cancel`) sluit dus ook geanimeerd.
- Bottom sheet (mobiel): greep + kop staan samen in een sticky balk (`allergenenpaneel__top`), zodat greep en × bij het scrollen blijven staan. Vegen naar beneden over die balk (pointer events, niet over de ×) sleept het paneel mee; meer dan 80px sluit, minder veert terug.
- Iconen in het paneel: eerst "Bevat", dan "Bevat niet" (volgorde in de DOM), 250ms + 40ms per icoon.
- Mobiel menu: de cirkel start in het midden van de hamburger (`--menu-x/--menu-y`). Bij een klik op een menulink sluit het menu meteen (de paginaovergang neemt het over); met Esc of × krimpt de cirkel terug. Hamburger → × via drie SVG-lijnen.
- Afwijking lightbox: de groei/krimp loopt via de Web Animations API (FLIP: `transform` + `clip-path` met dezelfde "cover"-uitsnede als de tegel, 450ms `--ease-out` / 300ms `--ease-in`) in plaats van `document.startViewTransition`. Tijdens een view transition gaan alle klikken en veegbewegingen naar de overgangslaag en niet naar de lightbox: sluiten of bladeren vlak na het openen werkte dan niet (S20-tests faalden). Achtergrond en knoppen faden mee. Krimpen gaat naar de tegel van de foto die op dat moment getoond wordt. Zonder Web Animations API of bij beperkte beweging opent de lightbox gewoon (CSS-fade van 150ms).
- Beperkte beweging: enkel een fade van 150ms (`--dur-reduced`), geen schuiven, cirkel, stagger of morph.
- Aangepaste tests: `S10` en `S20` wachten tot de open-animatie klaar is vóór ze meten.
