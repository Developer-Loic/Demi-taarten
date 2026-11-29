# S21 – Winkelmandje: opslag, overzicht en lege staat
Status: Klaar
Prioriteit: Must

**Als** klant **wil ik** een overzicht van wat ik in mijn mandje heb gestoken, ook als ik later terugkom **zodat** ik mijn keuze kan nakijken voor ik bestel.

## Acceptatiecriteria
- [ ] Er is één mandje-module (bv. `src/scripts/mandje.ts`) die het mandje bewaart in `localStorage` onder één vaste sleutel (bv. `demi-mandje`) als lijst van `{ slug, aantal }`, met functies om te lezen, toe te voegen, aantal te wijzigen, te verwijderen en leeg te maken, en die bij elke wijziging een event uitstuurt (bv. `mandje:gewijzigd`).
- [ ] Ongeldige of verouderde inhoud in `localStorage` (kapotte JSON, onbekende slug) laat de site niet crashen: onbekende items worden genegeerd/verwijderd.
- [ ] Gegeven het mandje is leeg, wanneer ik `/winkelmandje` open, dan zie ik een strikje/taartdoos-illustratie, de titel "Je mandje is nog *leeg*" en een primaire knop "Bekijk het aanbod" naar `/aanbod`.
- [ ] Gegeven `localStorage` bevat 1× framboos-pistache cake en 1× brookies (test zet dit vooraf via `page.addInitScript`), wanneer ik `/winkelmandje` open, dan zie ik de titel "Je *mandje*" en per item: foto, naam (`h3`), porties en prijs ("8–10 pers. · vanaf € 32") en het aantal.
- [ ] Naast de items staat een glas-kaart OVERZICHT met: Subtotaal (som van prijs × aantal, als "vanaf"-bedrag), Levering "n.t.b.", Totaal, een primaire knop "Verder naar bestellen →" naar `/bestellen` en de tekst "ⓘ Betalen gebeurt na bevestiging door Demi."
- [ ] De teller-badge in de header (S05) toont het totale aantal stuks uit het mandje en is verborgen bij 0; dit klopt na herladen van elke pagina.
- [ ] Bedragen staan in Belgisch formaat ("€ 56" of "€ 56,50").
- [ ] Werkt op mobiel (375px) en desktop (1280px): op 1280px staan de items links en het overzicht rechts (sticky); op 375px staan de items onder elkaar (foto 80px links), het overzicht eronder, en onderaan een sticky balk met "Totaal vanaf € 56" en een knop "Bestellen →".

## Design-notities
- design.md §7.4 Winkelmandje (desktop, mobiel, lege staat), §6.2 (teller-badge), §6.5 Glas-infokaart.
- Wireframes: tabblad **Winkelmandje** (`cartrow`, glas-overzicht, `mobbar`, "Lege toestand").
- Aannames: mandje in `localStorage`, "vanaf"-prijzen, leveringskost n.t.b., geen online betaling.

## Buiten scope
- Aantal wijzigen, verwijderen en opmerking (S22).
- Toevoegen vanuit een productkaart (S29).
- Animaties in het mandje (S32).

## Beslissingen
- Module `src/scripts/mandje.ts`: sleutel `demi-mandje` (lijst van `{ slug, aantal }`), functies `leesMandje`, `voegToe`, `zetAantal`, `verwijder`, `leegMandje`, `totaalAantal`, `mandjeRegels`, `subtotaal`, `bijWijziging`. Elke wijziging stuurt `mandje:gewijzigd` uit op `window` (detail `{ items }`); een wijziging in een ander tabblad (`storage`-event) wordt via `bijWijziging` ook doorgegeven. De opmerking (S22) staat apart onder `demi-mandje-opmerking`. Maximum 10 per product (S22).
- Opschonen: kapotte JSON = leeg mandje; onbekende slugs, ongeldige aantallen en rommel worden weggelaten, dubbele slugs samengeteld, en de opgeschoonde lijst wordt meteen teruggeschreven.
- Productgegevens in de browser: `src/components/ProductCatalogus.astro` zet op elke pagina (via BaseLayout) een klein JSON-blok `#demi-producten` met slug, naam, prijs, porties, thumbnail (192×240 via `getImage`) en alt. Zo kent elke pagina de geldige slugs (voor de teller) zonder `astro:content` in de browser.
- Teller-badge: het script in `Header.astro` zet bij laden en bij elke wijziging het aantal stuks, `hidden` bij 0, en werkt de naam "Winkelmandje, {n} items" bij.
- De pagina wordt in de browser opgebouwd (localStorage). Er is één `h1` waarvan de tekst wisselt: "Je *mandje*" of "Je mandje is nog *leeg*". Tot het script weet welke staat geldt, is geen van beide staten zichtbaar (`data-staat="laden"`); zonder JavaScript verschijnt een `<noscript>`-melding met een link naar `/bestellen`.
- Rijen komen uit een `<template>` (zodat de iconen uit `Icoon.astro` komen) en worden bij een wijziging bijgewerkt in plaats van opnieuw opgebouwd, zodat de focus behouden blijft.
- Lege staat: eigen lijnillustratie `src/components/Taartdoos.astro` (taartdoos met strik, `aria-hidden`), in een poederroze kaart (wireframe), met een korte lead-zin "Tijd om iets lekkers uit te kiezen." (VOORBEELD) en de primaire knop.
- De prijsregel per item toont de stukprijs ("8–10 pers. · vanaf € 32"); subtotaal en totaal zijn "vanaf"-bedragen. Het ⓘ-teken is het info-icoon (`aria-hidden`), zodat schermlezers het niet voorlezen.
- Overzicht: `.glass` met `--sh-1` (zoals S16/S17), vanaf 1024px rechts (360px) en plakkend onder de compacte header. Onder 1024px staat het onder de items, en is er een plakkende totaalbalk (`position: sticky; bottom: 0`) binnen de mandjesectie, zodat hij nooit over de footer schuift.
- Test-hulp `tests/hulp/mandje.ts` (`zetMandje` via `addInitScript`, enkel bij de eerste navigatie zodat herladen de inhoud bewaart).
- `tests/S04-basislayout.spec.ts`: h1 van `/winkelmandje` is nu "Je mandje is nog leeg" (leeg mandje).
- Tests: `tests/S21-winkelmandje-overzicht-lege-staat.spec.ts`.
