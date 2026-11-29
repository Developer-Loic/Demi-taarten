# S32 – Animaties in het winkelmandje
Status: Klaar
Prioriteit: Could

**Als** klant **wil ik** dat wijzigingen in mijn mandje vloeiend gebeuren **zodat** ik duidelijk zie wat er veranderde.

## Acceptatiecriteria
- [ ] Gegeven ik klik op + of −, dan rolt het cijfer verticaal: het oude cijfer schuift omhoog weg en het nieuwe komt van onder (250ms); het eindresultaat in de DOM is het juiste aantal.
- [ ] Gegeven een bedrag verandert, dan telt het subtotaal/totaal kort op of af naar het nieuwe bedrag (300ms); na de animatie staat het exacte bedrag in de DOM.
- [ ] Gegeven ik klik op "Verwijderen", dan schuift het item naar links en fadet het weg (300ms), en sluiten de andere items vloeiend aan (hoogte-animatie via `grid-template-rows: 1fr → 0fr`, 300ms); daarna is het item uit de DOM verwijderd.
- [ ] Animaties gebruiken enkel `transform`, `opacity` en `grid-template-rows` (geen `height`/`top`).
- [ ] Gegeven `prefers-reduced-motion: reduce`, dan veranderen cijfers en bedragen meteen en verdwijnt een verwijderd item zonder schuiven.
- [ ] Werkt op mobiel (375px) en desktop (1280px): ook de sticky totaalbalk op mobiel toont het geanimeerde bedrag correct.

## Design-notities
- design.md §8.6 "In het mandje", §8.1, §8.9.
- Wireframes: tabblad **Winkelmandje** (notitie "Verwijderen: rij klapt zacht dicht · aantal-cijfer rolt bij wijzigen").

## Buiten scope
- Nieuwe functionaliteit in het mandje.

## Beslissingen
- Rollend cijfer: het oude cijfer is een tijdelijke `aria-hidden`-kopie die omhoog wegschuift; het nieuwe komt van onder (250ms). De DOM bevat altijd meteen het juiste aantal. De rolrichting is altijd omhoog, ook bij −.
- Optellen van bedragen: de tekst in de DOM is altijd het exacte bedrag. Het tellen is enkel visueel, via een `::after` met `data-teller` (300ms, ease-out), zodat schermlezers en tests nooit een tussenwaarde zien. Dit geldt ook voor de sticky totaalbalk.
- Verwijderen: de binnenkant schuift 48px naar links en fadet (300ms, `--ease-in`). Daarna klapt de rij dicht (`grid-template-rows: 1fr → 0fr`, 300ms) en verdwijnt ze uit de DOM. Na elkaar, niet tegelijk, zodat het item eerst zichtbaar weggaat. Tijdens het verdwijnen is de rij `inert`.
- De rijopbouw werd `li.mandje-rij > div.mandje-rij__binnen` (het grid zit nu op `__binnen`).
- Beperkte beweging: alles meteen.
