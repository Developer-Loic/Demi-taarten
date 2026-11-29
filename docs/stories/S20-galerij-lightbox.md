# S20 – Galerij: lightbox
Status: Klaar
Prioriteit: Should

**Als** bezoeker **wil ik** een foto uit de galerij groot kunnen bekijken en doorbladeren **zodat** ik de details van een taart goed zie.

## Acceptatiecriteria
- [ ] Gegeven ik klik op een foto in de galerij, dan opent een `<dialog>` (modaal) met de foto groot, het bijschrift in Cormorant italic, een teller "3 / 12" (positie / totaal binnen de huidige filter), knoppen "Vorige" en "Volgende" (‹ ›) en een sluitknop (×), allemaal met toegankelijke naam.
- [ ] Gegeven de lightbox is open, wanneer ik op pijltje rechts/links druk of op de knoppen klik, dan toont hij de volgende/vorige foto en past de teller zich aan; na de laatste foto komt de eerste (en omgekeerd).
- [ ] Gegeven een filter is actief (bv. Huwelijk), dan bladert de lightbox enkel door de zichtbare foto's.
- [ ] Gegeven de lightbox is open, wanneer ik op Esc druk, op × klik of naast de foto klik, dan sluit hij en krijgt de aangeklikte foto opnieuw focus.
- [ ] De grote foto laadt in een groter formaat dan de tegel en heeft dezelfde `alt`.
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 375px vult de lightbox het hele scherm en kan ik met een horizontale veeg naar de volgende/vorige foto; op 1280px staat de foto gecentreerd met pijlen links en rechts.

## Design-notities
- design.md §7.3 Galerij (lightbox), §10 (`<dialog>`, focus terugzetten).
- Wireframes: tabblad **Galerij**, blok "Lightbox (open toestand)".

## Buiten scope
- Foto die vanuit de tegel naar groot groeit (S39).

## Beslissingen
- Component `src/components/Lightbox.astro`, één keer op `/galerij`. Een `<dialog aria-label="Foto vergroot">`, geopend met `showModal()` (de rest van de pagina is dan inert; scrollen staat stil via de globale regel uit S10).
- Openen: één klikluisteraar op `document` voor alle `[data-galerij-tegel]`. De gewone link naar de grote foto blijft de fallback zonder JavaScript; Ctrl/Cmd/Shift-klik opent de foto zoals een gewone link.
- Inhoud: de grote foto (`src` = de link van de tegel, 1600px WebP, `width`/`height` uit `data-groot-*` tegen verspringen) met dezelfde `alt` als de tegel, het bijschrift in Cormorant italic, de teller "3 / 12" en de knoppen "Vorige foto", "Volgende foto" (‹ ›, Lucide chevrons) en "Sluiten" (×). De zichtbare teller is `aria-hidden`; een visueel verborgen `aria-live`-gebied meldt "Foto 3 van 12: {bijschrift}" bij elke wissel.
- Bladeren: pijltjestoetsen, knoppen en vegen; rondlopend. De reeks wordt bij het openen bepaald uit de tegels die niet verborgen zijn (huidige filter, S19), in DOM-volgorde.
- Sluiten: Esc (native `cancel`), × of een klik op het donkere vlak (alles behalve foto, bijschrift en knoppen). Het `close`-event geeft de aangeklikte tegel weer focus. Bij openen krijgt de sluitknop de focus (eerste focusbare element).
- Vegen: pointer-events op het podium (enkel touch/pen), > 50px horizontaal en meer horizontaal dan verticaal; `touch-action: pan-y pinch-zoom`, zodat de browser horizontaal vegen niet zelf afhandelt. Een veeg wordt niet als "klik naast de foto" gezien. De test veegt met echte touch-events via CDP.
- Opmaak: de dialog vult altijd het hele venster (chocolade 94%, crème tekst, lichtroze focusrand zoals op groen). Mobiel: pijlen als ronde knoppen (48px) onderaan over het vlak, foto max. schermhoogte − 170px. Vanaf 768px: raster ‹ foto › met de foto gecentreerd en de pijlen (56px) links en rechts.
- Geen animatie (de foto die vanuit de tegel groeit volgt in S39).
- Tests: `tests/S20-galerij-lightbox.spec.ts`.
