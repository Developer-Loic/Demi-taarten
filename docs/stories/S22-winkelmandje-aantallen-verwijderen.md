# S22 – Winkelmandje: aantallen, verwijderen en opmerking
Status: Klaar
Prioriteit: Must

**Als** klant **wil ik** in mijn mandje aantallen aanpassen, items verwijderen en een opmerking toevoegen **zodat** mijn bestelling precies klopt.

## Acceptatiecriteria
- [ ] Per item staat een hoeveelheidskiezer [ − aantal + ] met icoonknoppen van 44×44px en toegankelijke namen ("Aantal Framboos-pistache cake verlagen/verhogen"); het aantal staat in een element met `aria-live="polite"`.
- [ ] Gegeven een item met aantal 1, wanneer ik op + klik, dan wordt het aantal 2, worden subtotaal en totaal meteen herberekend en past de teller-badge in de header zich aan; na herladen is het aantal nog steeds 2.
- [ ] Gegeven een item met aantal 1, dan is de knop − uitgeschakeld (verwijderen gebeurt via "Verwijderen"); het maximum per item is 10 en dan is + uitgeschakeld.
- [ ] Gegeven ik klik op "Verwijderen" bij een item, dan verdwijnt dat item, worden de bedragen herberekend en wordt "Framboos-pistache cake verwijderd uit je mandje." aangekondigd; de focus gaat naar een logisch volgend element (volgend item of de titel).
- [ ] Gegeven ik verwijder het laatste item, dan verschijnt de lege staat uit S21.
- [ ] Onder de items staat een textarea "Opmerking bij je bestelling"; wat ik typ wordt bewaard in `localStorage` en staat er nog na herladen.
- [ ] Werkt op mobiel (375px) en desktop (1280px): de hoeveelheidskiezer en "Verwijderen" zijn op 375px naast of onder de productinfo zonder overlapping, en de sticky totaalbalk toont het bijgewerkte bedrag.

## Design-notities
- design.md §7.4 Winkelmandje, §6.3 Icoonknop (hoeveelheid +/−), §6.8 Formulieren (textarea).
- Wireframes: tabblad **Winkelmandje** (`qty`, "Verwijderen", "Opmerking bij je bestelling").

## Buiten scope
- Rollend cijfer, optellend totaal en dichtklappende rij (S32).

## Beslissingen
- Hoeveelheidskiezer: `role="group"` met naam "Aantal {naam}", twee `.icoonknop`-knoppen (44×44, nieuw icoon `min`) en het aantal in een `<span aria-live="polite">`. Wordt de knop met focus uitgeschakeld (bij 1 of 10), dan gaat de focus naar de andere knop.
- "Verwijderen" is een tekstknop (cacao, onderlijnd, 44px hoog) met als naam "{naam} verwijderen" (bevat de zichtbare tekst). Na verwijderen gaat de focus naar de naam (`h3`, `tabindex="-1"`) van het volgende item, anders naar de `h1`. De aankondiging staat in een visueel verborgen `role="status"`-gebied.
- Opmerking: component `Tekstvak` (S13), wordt bij elke invoer bewaard (leeg = sleutel weg).
- Mobiel: foto 80px links, daarnaast naam en prijs, daaronder de kiezer links en "Verwijderen" rechts. Vanaf 768px staan kiezer en "Verwijderen" in een kolom rechts.
- Geen animaties (S32).
- Tests: `tests/S22-winkelmandje-aantallen-verwijderen.spec.ts`.
